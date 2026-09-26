package com.cloudwing.server.device.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.device.converter.DeviceConverter;
import com.cloudwing.server.device.entity.*;
import com.cloudwing.server.device.mapper.*;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.security.Actor;
import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DeviceServiceImpl implements DeviceService {
  private final StationMapper stations;
  private final NodeMapper nodes;
  private final DroneMapper drones;
  private final BindingMapper bindings;
  private final com.cloudwing.server.audit.service.AuditService audit;

  @Override
  public RegistrationLocations registrationLocations() {
    var ss =
        stations.selectList(
            new QueryWrapper<StationEntity>()
                .select("station_id", "station_name")
                .eq("status", "ENABLED")
                .orderByAsc("station_name", "station_id")
                .last("LIMIT 1001"));
    var ns =
        nodes.selectList(
            new QueryWrapper<NodeEntity>()
                .select("node_id", "node_name")
                .eq("status", "ENABLED")
                .orderByAsc("node_name", "node_id")
                .last("LIMIT 1001"));
    if (ss.size() > 1000 || ns.size() > 1000)
      throw new BusinessException(503, "REGISTRATION_LOCATION_LIMIT");
    return new RegistrationLocations(
        ss.stream().map(s -> new RegistrationStationOption(s.stationId, s.stationName)).toList(),
        ns.stream().map(n -> new RegistrationNodeOption(n.nodeId, n.nodeName)).toList());
  }

  @Override
  public void validateRegistrationLocations(String nodeId, String stationId) {
    if (nodeId != null) {
      var node = nodes.selectById(nodeId);
      if (node == null || !"ENABLED".equals(node.status))
        throw new BusinessException(400, "REGISTRATION_LOCATION_UNAVAILABLE");
    }
    if (stationId != null) {
      var station = stations.selectById(stationId);
      if (station == null || !"ENABLED".equals(station.status))
        throw new BusinessException(400, "REGISTRATION_LOCATION_UNAVAILABLE");
    }
  }

  @Value("${cloudwing.offline-seconds}")
  private long offlineSeconds;

  private <T> QueryWrapper<T> page(
      long page, long size, String sort, String direction, Set<String> whitelist, String id) {
    long offset = Checks.offset(page, size);
    if (!whitelist.contains(sort) || !Set.of("asc", "desc").contains(direction))
      throw new BusinessException(400, "INVALID_SORT");
    return new QueryWrapper<T>()
        .orderBy(true, "asc".equals(direction), sort, id)
        .last("LIMIT " + size + " OFFSET " + offset);
  }

  @Override
  public StationPage stations(long p, long s, String sort, String dir) {
    Actor.current();
    var q =
        this.<StationEntity>page(
                p, s, sort, dir, Set.of("station_id", "station_name"), "station_id")
            .eq("status", "ENABLED");
    long total = stations.selectCount(new QueryWrapper<StationEntity>().eq("status", "ENABLED"));
    return new StationPage(
        stations.selectList(q).stream().map(DeviceConverter::station).toList(),
        p,
        s,
        total,
        Checks.pages(total, s));
  }

  @Override
  public NodePage nodes(long p, long s, String sort, String dir) {
    Actor.current();
    var q =
        this.<NodeEntity>page(
                p, s, sort, dir, Set.of("node_id", "node_name", "april_tag_id"), "node_id")
            .eq("status", "ENABLED");
    long total = nodes.selectCount(new QueryWrapper<NodeEntity>().eq("status", "ENABLED"));
    return new NodePage(
        nodes.selectList(q).stream().map(DeviceConverter::node).toList(),
        p,
        s,
        total,
        Checks.pages(total, s));
  }

  private AgentSummary summary(BindingEntity e) {
    return DeviceConverter.agent(e, online(e), healthy(e));
  }

  private boolean online(BindingEntity e) {
    var now = Checks.now();
    return !"OFFLINE".equals(e.status)
        && e.lastHeartbeatAt != null
        && e.lastHeartbeatAt.plusSeconds(offlineSeconds).isAfter(now)
        && e.heartbeatValidUntil != null
        && e.heartbeatValidUntil.isAfter(now);
  }

  private boolean healthy(BindingEntity e) {
    var now = Checks.now();
    return e.isHealthy && e.healthAt != null && e.healthAt.plusSeconds(offlineSeconds).isAfter(now);
  }

  @Override
  public AgentSummary binding(String agentId, String droneId) {
    BindingEntity e = bindings.selectById(agentId);
    if (e == null || !Objects.equals(e.droneId, droneId) || !e.isEnabled)
      throw new BusinessException(400, "DEVICE_BINDING_MISMATCH");
    return summary(e);
  }

  @Override
  public DronePage drones(long p, long s, String sort, String dir, DroneStatus filter) {
    Actor.require(RoleCode.OPERATOR, RoleCode.ADMIN);
    Checks.offset(p, s);
    if (!Set.of("drone_id", "drone_name", "status").contains(sort)
        || !Set.of("asc", "desc").contains(dir)) throw new BusinessException(400, "INVALID_SORT");
    // Local demo inventory is bounded independently from order/mission history.
    var bs = bindings.selectList(new QueryWrapper<BindingEntity>().last("LIMIT 1001"));
    var ds = drones.selectList(new QueryWrapper<DroneEntity>().last("LIMIT 1001"));
    if (bs.size() > 1000 || ds.size() > 1000)
      throw new BusinessException(503, "DEVICE_INVENTORY_LIMIT");
    Map<String, AgentSummary> byDrone = new HashMap<>();
    bs.forEach(e -> byDrone.put(e.droneId, summary(e)));
    var list =
        ds.stream()
            .filter(e -> byDrone.containsKey(e.droneId))
            .map(e -> DeviceConverter.drone(e, byDrone.get(e.droneId)))
            .filter(e -> filter == null || e.status() == filter)
            .sorted(
                Comparator.comparing(
                        (DroneSummary d) ->
                            switch (sort) {
                              case "drone_name" -> d.droneName();
                              case "status" -> d.status().name();
                              default -> d.droneId();
                            })
                    .thenComparing(DroneSummary::droneId))
            .toList();
    if (dir.equals("desc")) {
      list = new ArrayList<>(list);
      Collections.reverse(list);
    }
    long n = list.size();
    return new DronePage(
        list.stream().skip(Checks.offset(p, s)).limit(s).toList(), p, s, n, Checks.pages(n, s));
  }

  @Override
  public AgentPage agents(long p, long s, String sort, String dir, AgentStatus filter) {
    Actor.require(RoleCode.OPERATOR, RoleCode.ADMIN);
    Checks.offset(p, s);
    if (!Set.of("agent_id", "last_heartbeat_at", "status").contains(sort)
        || !Set.of("asc", "desc").contains(dir)) throw new BusinessException(400, "INVALID_SORT");
    var all = bindings.selectList(new QueryWrapper<BindingEntity>().last("LIMIT 1001"));
    if (all.size() > 1000) throw new BusinessException(503, "DEVICE_INVENTORY_LIMIT");
    var list =
        all.stream()
            .map(this::summary)
            .filter(a -> filter == null || a.status() == filter)
            .sorted(
                Comparator.comparing(
                        (AgentSummary a) ->
                            switch (sort) {
                              case "last_heartbeat_at" -> Objects.toString(a.lastHeartbeatAt(), "");
                              case "status" -> a.status().name();
                              default -> a.agentId();
                            })
                    .thenComparing(AgentSummary::agentId))
            .toList();
    if (dir.equals("desc")) {
      list = new ArrayList<>(list);
      Collections.reverse(list);
    }
    long n = list.size();
    return new AgentPage(
        list.stream().skip(Checks.offset(p, s)).limit(s).toList(), p, s, n, Checks.pages(n, s));
  }

  @Override
  public DeliveryNode requireRoute(String stationId, String nodeId) {
    requireStation(stationId);
    var node = nodes.selectById(nodeId);
    if (node == null
        || !"ENABLED".equals(node.status)
        || !Objects.equals(node.stationId, stationId))
      throw new BusinessException(400, "ROUTE_NOT_ENABLED");
    return DeviceConverter.node(node);
  }

  @Override
  public DeliveryStation requireStation(String stationId) {
    var station = stations.selectById(stationId);
    if (station == null || !"ENABLED".equals(station.status))
      throw new BusinessException(400, "ROUTE_NOT_ENABLED");
    return DeviceConverter.station(station);
  }

  @Override
  @Transactional
  public AgentSummary reserve(String agentId, String droneId, String missionId) {
    BindingEntity row = bindings.lock(agentId);
    AgentSummary a = binding(agentId, droneId);
    var drone = drones.selectById(droneId);
    if (!a.canAssign()
        || drone == null
        || !drone.isEnabled
        || !"SimulatedFlightController".equals(drone.flightControllerType))
      throw BusinessException.conflict("DEVICE_NOT_ASSIGNABLE");
    row.activeMissionId = missionId;
    bindings.updateById(row);
    return a;
  }

  @Override
  public void requireStartable(String agentId, String droneId, String missionId) {
    var a = binding(agentId, droneId);
    var e = bindings.selectById(agentId);
    if (!a.isOnline()
        || a.isReconciliationRequired()
        || !missionId.equals(a.activeMissionId())
        || !e.isHealthy
        || e.healthAt == null
        || e.healthAt.plusSeconds(offlineSeconds).isBefore(Checks.now()))
      throw BusinessException.conflict("DEVICE_NOT_STARTABLE");
  }

  @Override
  public void release(String agentId, String missionId) {
    bindings.release(agentId, missionId);
  }

  @Override
  public void reconcile(String agentId) {
    var e = bindings.lock(agentId);
    if (e != null) {
      e.isReconciliationRequired = true;
      bindings.updateById(e);
    }
  }

  @Override
  public String activeMission(String agentId, String droneId) {
    return binding(agentId, droneId).activeMissionId();
  }

  private String optional(String value) {
    return value == null || value.isBlank() ? null : value.trim();
  }

  private AgentSummary agentForDrone(String droneId) {
    if (droneId == null) return null;
    var matches =
        bindings.selectList(
            new QueryWrapper<BindingEntity>().eq("drone_id", droneId).last("LIMIT 2"));
    return matches.size() == 1 ? summary(matches.get(0)) : null;
  }

  @Override
  public AdminStationPage adminStations(long p, long s, String sort, String dir) {
    Actor.require(RoleCode.ADMIN);
    long total = stations.selectCount(null);
    var query =
        this.<StationEntity>page(
            p, s, sort, dir, Set.of("station_id", "station_name"), "station_id");
    return new AdminStationPage(
        stations.selectList(query).stream().map(DeviceConverter::adminStation).toList(),
        p,
        s,
        total,
        Checks.pages(total, s));
  }

  @Override
  @Transactional
  public AdminStationSummary createStation(String key, StationCreateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/stations",
        key,
        request,
        201,
        AdminStationSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(request.stationName(), 100);
          if (!Set.of("ENABLED", "DISABLED").contains(request.status()))
            throw new BusinessException(400, "INVALID_PARAMETER");
          var now = Checks.now();
          var row = new StationEntity();
          row.stationId = UUID.randomUUID().toString();
          row.stationName = request.stationName().trim();
          row.latitudeDeg = request.latitudeDeg();
          row.longitudeDeg = request.longitudeDeg();
          row.status = request.status();
          row.version = 0L;
          row.createdAt = now;
          row.updatedAt = now;
          stations.insert(row);
          audit.record(Actor.id(), "STATION_CREATED", row.stationId);
          return DeviceConverter.adminStation(row);
        });
  }

  @Override
  @Transactional
  public AdminStationSummary setStationStatus(
      String stationId, String key, AdminStatusUpdateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/stations/" + stationId + "/status",
        key,
        request,
        200,
        AdminStationSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(request.reason(), 500);
          var row = stations.lock(stationId);
          if (row == null) throw BusinessException.missing();
          Checks.version(row.version, request.expectedVersion());
          if (!request.enabled() && stations.countActive(stationId) > 0)
            throw BusinessException.conflict("RESOURCE_HAS_ACTIVE_MISSION");
          if (stations.updateStatus(
                  stationId, request.enabled() ? "ENABLED" : "DISABLED", row.version, Checks.now())
              != 1) throw BusinessException.conflict("VERSION_CONFLICT");
          audit.record(
              Actor.id(), request.enabled() ? "STATION_ENABLED" : "STATION_DISABLED", stationId);
          return DeviceConverter.adminStation(stations.selectById(stationId));
        });
  }

  @Override
  public AdminNodePage adminNodes(long p, long s, String sort, String dir) {
    Actor.require(RoleCode.ADMIN);
    long total = nodes.selectCount(null);
    var query = this.<NodeEntity>page(p, s, sort, dir, Set.of("node_id", "node_name"), "node_id");
    return new AdminNodePage(
        nodes.selectList(query).stream().map(DeviceConverter::adminNode).toList(),
        p,
        s,
        total,
        Checks.pages(total, s));
  }

  @Override
  @Transactional
  public AdminNodeSummary createNode(String key, NodeCreateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/nodes",
        key,
        request,
        201,
        AdminNodeSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(request.nodeName(), 100);
          var station = stations.selectById(request.stationId());
          if (station == null || !"ENABLED".equals(station.status))
            throw new BusinessException(400, "REGISTRATION_LOCATION_UNAVAILABLE");
          if (nodes.selectCount(
                  new QueryWrapper<NodeEntity>().eq("april_tag_id", request.aprilTagId()))
              > 0) throw BusinessException.conflict("APRIL_TAG_ALREADY_EXISTS");
          var now = Checks.now();
          var row = new NodeEntity();
          row.nodeId = UUID.randomUUID().toString();
          row.stationId = request.stationId();
          row.nodeName = request.nodeName().trim();
          row.locationDescription = optional(request.locationDescription());
          row.nodeType = optional(request.nodeType());
          row.latitudeDeg = request.latitudeDeg();
          row.longitudeDeg = request.longitudeDeg();
          row.aprilTagId = request.aprilTagId();
          row.areaLengthMm = request.areaLengthMm();
          row.areaWidthMm = request.areaWidthMm();
          row.maxPayloadKg = request.maxPayloadKg();
          row.safetyRadiusM = request.safetyRadiusM();
          row.status = request.status();
          row.remark = optional(request.remark());
          row.version = 0L;
          row.createdAt = now;
          row.updatedAt = now;
          try {
            nodes.insert(row);
          } catch (org.springframework.dao.DuplicateKeyException e) {
            throw BusinessException.conflict("APRIL_TAG_ALREADY_EXISTS");
          }
          audit.record(Actor.id(), "NODE_CREATED", row.nodeId);
          return DeviceConverter.adminNode(row);
        });
  }

  @Override
  @Transactional
  public AdminNodeSummary setNodeStatus(
      String nodeId, String key, AdminStatusUpdateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/nodes/" + nodeId + "/status",
        key,
        request,
        200,
        AdminNodeSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(request.reason(), 500);
          var row = nodes.lock(nodeId);
          if (row == null) throw BusinessException.missing();
          Checks.version(row.version, request.expectedVersion());
          if (!request.enabled() && nodes.countActive(nodeId) > 0)
            throw BusinessException.conflict("RESOURCE_HAS_ACTIVE_MISSION");
          if (request.enabled()) {
            var station = stations.selectById(row.stationId);
            if (station == null || !"ENABLED".equals(station.status))
              throw BusinessException.conflict("STATION_DISABLED");
          }
          if (nodes.updateStatus(
                  nodeId, request.enabled() ? "ENABLED" : "DISABLED", row.version, Checks.now())
              != 1) throw BusinessException.conflict("VERSION_CONFLICT");
          audit.record(Actor.id(), request.enabled() ? "NODE_ENABLED" : "NODE_DISABLED", nodeId);
          return DeviceConverter.adminNode(nodes.selectById(nodeId));
        });
  }

  @Override
  public AdminDronePage adminDrones(
      long p, long s, String sort, String dir, Boolean enabled, String keyword) {
    Actor.require(RoleCode.ADMIN);
    long offset = Checks.offset(p, s);
    if (!Set.of("created_at", "drone_name", "drone_id").contains(sort)
        || !Set.of("asc", "desc").contains(dir)) throw new BusinessException(400, "INVALID_SORT");
    var query = new QueryWrapper<DroneEntity>();
    if (enabled != null) query.eq("is_enabled", enabled);
    if (keyword != null && !keyword.isBlank()) {
      Checks.text(keyword, 100);
      String value =
          "%" + keyword.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
      query.and(
          q ->
              q.apply("drone_id LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("drone_name LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("serial_number LIKE {0} ESCAPE '!'", value));
    }
    long total = drones.selectCount(query);
    query
        .orderBy(true, "asc".equals(dir), sort, "drone_id")
        .last("LIMIT " + s + " OFFSET " + offset);
    return new AdminDronePage(
        drones.selectList(query).stream()
            .map(row -> DeviceConverter.adminDrone(row, agentForDrone(row.droneId)))
            .toList(),
        p,
        s,
        total,
        Checks.pages(total, s));
  }

  @Override
  @Transactional
  public AdminDroneSummary createDrone(String key, AdminDroneCreateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/drones",
        key,
        request,
        201,
        AdminDroneSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(request.droneName(), 100);
          Checks.text(request.serialNumber(), 100);
          Checks.text(request.model(), 100);
          Checks.text(request.flightControllerType(), 100);
          String stationId = optional(request.stationId());
          if (stationId != null && stations.selectById(stationId) == null)
            throw new BusinessException(400, "REGISTRATION_LOCATION_UNAVAILABLE");
          var now = Checks.now();
          var row = new DroneEntity();
          row.droneId = UUID.randomUUID().toString();
          row.droneName = request.droneName().trim();
          row.serialNumber = request.serialNumber().trim();
          row.model = request.model().trim();
          row.flightControllerType = request.flightControllerType().trim();
          row.deviceSource = request.deviceSource();
          row.stationId = stationId;
          row.maxPayloadKg = request.maxPayloadKg();
          row.enduranceMinutes = request.enduranceMinutes();
          row.maxRangeKm = request.maxRangeKm();
          row.businessPurpose = optional(request.businessPurpose());
          row.remark = optional(request.remark());
          row.isEnabled = request.isEnabled();
          row.version = 0L;
          row.createdAt = now;
          row.updatedAt = now;
          try {
            drones.insert(row);
          } catch (org.springframework.dao.DuplicateKeyException e) {
            throw BusinessException.conflict("DRONE_ALREADY_EXISTS");
          }
          String agentId = optional(request.agentId());
          if (agentId != null) {
            var agent = bindings.lock(agentId);
            if (agent == null) throw new BusinessException(400, "AGENT_NOT_FOUND");
            if (agent.droneId != null
                || bindings.bind(agentId, row.droneId, agent.version, now) != 1)
              throw BusinessException.conflict("AGENT_ALREADY_BOUND");
          }
          audit.record(Actor.id(), "DRONE_CREATED", row.droneId);
          return DeviceConverter.adminDrone(row, agentForDrone(row.droneId));
        });
  }

  @Override
  @Transactional
  public AdminDroneSummary setDroneStatus(
      String droneId, String key, AdminStatusUpdateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/drones/" + droneId + "/status",
        key,
        request,
        200,
        AdminDroneSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(request.reason(), 500);
          var row = drones.lock(droneId);
          if (row == null) throw BusinessException.missing();
          Checks.version(row.version, request.expectedVersion());
          var agent = agentForDrone(droneId);
          if (!request.enabled() && agent != null && agent.isBusy())
            throw BusinessException.conflict("RESOURCE_HAS_ACTIVE_MISSION");
          if (drones.updateEnabled(droneId, request.enabled(), row.version, Checks.now()) != 1)
            throw BusinessException.conflict("VERSION_CONFLICT");
          audit.record(Actor.id(), request.enabled() ? "DRONE_ENABLED" : "DRONE_DISABLED", droneId);
          var updated = drones.selectById(droneId);
          return DeviceConverter.adminDrone(updated, agentForDrone(droneId));
        });
  }

  @Override
  public AdminAgentPage adminAgents(
      long p, long s, String sort, String dir, Boolean enabled, String keyword) {
    Actor.require(RoleCode.ADMIN);
    long offset = Checks.offset(p, s);
    if (!Set.of("created_at", "agent_name", "agent_id").contains(sort)
        || !Set.of("asc", "desc").contains(dir)) throw new BusinessException(400, "INVALID_SORT");
    var query = new QueryWrapper<BindingEntity>();
    if (enabled != null) query.eq("is_enabled", enabled);
    if (keyword != null && !keyword.isBlank()) {
      Checks.text(keyword, 100);
      String value =
          "%" + keyword.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
      query.and(
          q ->
              q.apply("agent_id LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("agent_name LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("agent_identifier LIKE {0} ESCAPE '!'", value));
    }
    long total = bindings.selectCount(query);
    query
        .orderBy(true, "asc".equals(dir), sort, "agent_id")
        .last("LIMIT " + s + " OFFSET " + offset);
    return new AdminAgentPage(
        bindings.selectList(query).stream()
            .map(row -> DeviceConverter.adminAgent(row, online(row), healthy(row)))
            .toList(),
        p,
        s,
        total,
        Checks.pages(total, s));
  }

  @Override
  @Transactional
  public AdminAgentSummary createAgent(String key, AdminAgentCreateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/agents",
        key,
        request,
        201,
        AdminAgentSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(request.agentName(), 100);
          Checks.text(request.agentIdentifier(), 100);
          Checks.text(request.agentVersion(), 64);
          Checks.text(request.configVersion(), 64);
          Checks.text(request.protocol(), 40);
          String droneId = optional(request.droneId());
          if (droneId != null) {
            if (drones.selectById(droneId) == null)
              throw new BusinessException(400, "DRONE_NOT_FOUND");
            if (bindings.selectCount(new QueryWrapper<BindingEntity>().eq("drone_id", droneId)) > 0)
              throw BusinessException.conflict("DRONE_ALREADY_BOUND");
          }
          var now = Checks.now();
          var row = new BindingEntity();
          row.agentId = UUID.randomUUID().toString();
          row.agentName = request.agentName().trim();
          row.agentIdentifier = request.agentIdentifier().trim();
          row.agentType = request.agentType();
          row.droneId = droneId;
          row.agentVersion = request.agentVersion().trim();
          row.configVersion = request.configVersion().trim();
          row.protocol = request.protocol().trim();
          row.status = request.isEnabled() ? "OFFLINE" : "DISABLED";
          row.isHealthy = false;
          row.isReconciliationRequired = false;
          row.isEnabled = request.isEnabled();
          row.remark = optional(request.remark());
          row.version = 0L;
          row.createdAt = now;
          row.updatedAt = now;
          try {
            bindings.insert(row);
          } catch (org.springframework.dao.DuplicateKeyException e) {
            throw BusinessException.conflict("AGENT_ALREADY_EXISTS");
          }
          audit.record(Actor.id(), "AGENT_CREATED", row.agentId);
          return DeviceConverter.adminAgent(row, false, false);
        });
  }

  @Override
  @Transactional
  public AdminAgentSummary setAgentStatus(
      String agentId, String key, AdminStatusUpdateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/agents/" + agentId + "/status",
        key,
        request,
        200,
        AdminAgentSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(request.reason(), 500);
          var row = bindings.lock(agentId);
          if (row == null) throw BusinessException.missing();
          Checks.version(row.version, request.expectedVersion());
          if (!request.enabled() && row.activeMissionId != null)
            throw BusinessException.conflict("RESOURCE_HAS_ACTIVE_MISSION");
          if (bindings.updateEnabled(agentId, request.enabled(), row.version, Checks.now()) != 1)
            throw BusinessException.conflict("VERSION_CONFLICT");
          audit.record(Actor.id(), request.enabled() ? "AGENT_ENABLED" : "AGENT_DISABLED", agentId);
          var updated = bindings.selectById(agentId);
          return DeviceConverter.adminAgent(updated, online(updated), healthy(updated));
        });
  }

  @Override
  public long adminStationCount() {
    Actor.require(RoleCode.ADMIN);
    return stations.selectCount(null);
  }

  @Override
  public long adminNodeCount() {
    Actor.require(RoleCode.ADMIN);
    return nodes.selectCount(null);
  }

  @Override
  public long adminDroneCount() {
    Actor.require(RoleCode.ADMIN);
    return drones.selectCount(null);
  }

  @Override
  public long adminAgentCount() {
    Actor.require(RoleCode.ADMIN);
    return bindings.selectCount(null);
  }

  @Override
  public void heartbeat(MessageEnvelope m, AgentHeartbeat hb) {
    binding(m.agentId(), m.droneId());
    var e = bindings.lock(m.agentId());
    if (e.lastHeartbeatAt != null && !m.occurredAt().isAfter(e.lastHeartbeatAt)) return;
    if (m.occurredAt().isAfter(Checks.now().plusSeconds(5))) return;
    e.agentVersion = hb.agentVersion();
    e.status = hb.agentStatus().name();
    e.lastHeartbeatAt = m.occurredAt();
    String until = hb.modules().path("valid_until").asText(null);
    e.heartbeatValidUntil = until == null ? m.occurredAt() : Instant.parse(until);
    if (hb.activeMissionId() != null && !Objects.equals(hb.activeMissionId(), e.activeMissionId))
      e.isReconciliationRequired = true;
    bindings.updateById(e);
  }

  @Override
  public void health(MessageEnvelope m, HealthPayload h) {
    binding(m.agentId(), m.droneId());
    var e = bindings.lock(m.agentId());
    if (e.healthAt != null && !m.occurredAt().isAfter(e.healthAt)) return;
    if (m.occurredAt().isAfter(Checks.now().plusSeconds(5))) return;
    e.healthAt = m.occurredAt();
    e.isHealthy =
        Boolean.TRUE.equals(h.isSimulated())
            && h.modules().path("flight_connected").asBoolean(false)
            && h.modules().path("is_online").asBoolean(false);
    bindings.updateById(e);
  }
}
