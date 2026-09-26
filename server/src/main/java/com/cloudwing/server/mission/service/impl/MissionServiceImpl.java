package com.cloudwing.server.mission.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.cloudwing.server.audit.service.AuditService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.generated.state.StateMachines;
import com.cloudwing.server.mission.converter.MissionConverter;
import com.cloudwing.server.mission.entity.*;
import com.cloudwing.server.mission.mapper.*;
import com.cloudwing.server.mission.service.MissionService;
import com.cloudwing.server.order.service.OrderService;
import com.cloudwing.server.security.Actor;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MissionServiceImpl implements MissionService {
  private final MissionMapper missions;
  private final CommandMapper commands;
  private final OutboxMapper outbox;
  private final EventMapper events;
  private final DeliveryMapper deliveries;
  private final OrderService orders;
  private final DeviceService devices;
  private final AuditService audit;

  @Value("${cloudwing.command-seconds}")
  private long commandSeconds;

  private static String id() {
    return UUID.randomUUID().toString();
  }

  private MissionEntity require(String id) {
    var e = missions.selectById(id);
    if (e == null) throw BusinessException.missing();
    return e;
  }

  private void save(MissionEntity e, long version) {
    if (missions.updateVersion(e, version) != 1)
      throw BusinessException.conflict("VERSION_CONFLICT");
  }

  @Override
  @Transactional
  public MissionSummary create(String key, MissionCreateRequest b) {
    Actor.require(RoleCode.OPERATOR);
    return audit.once(
        "/api/v1/missions",
        key,
        b,
        201,
        MissionSummary.class,
        () -> {
          audit.lockDispatch();
          var original = orders.get(b.orderId());
          Checks.version(original.version(), b.expectedOrderVersion());
          Checks.transition(
              "OrderStatus", original.status().name(), OrderStatus.DISPATCHING.name());
          var node = devices.requireRoute(original.stationId(), original.nodeId());
          String missionId = id();
          var binding = devices.reserve(b.agentId(), b.droneId(), missionId);
          var order = orders.assign(b.orderId(), b.expectedOrderVersion(), missionId);
          var m = new MissionEntity();
          m.missionId = missionId;
          m.orderId = b.orderId();
          m.userId = order.userId();
          m.droneId = b.droneId();
          m.agentId = b.agentId();
          Checks.transition(
              "MissionStatus", MissionStatus.CREATED.name(), MissionStatus.ASSIGNED.name());
          m.status = MissionStatus.ASSIGNED.name();
          m.targetLatitudeDeg = node.latitudeDeg();
          m.targetLongitudeDeg = node.longitudeDeg();
          m.targetAprilTagId = node.aprilTagId();
          m.configVersion = binding.configVersion();
          m.version = 1L;
          m.lastEventSequence = 0L;
          m.createdAt = Checks.now();
          m.updatedAt = m.createdAt;
          m.isReconciliationRequired = false;
          m.hasEventGap = false;
          m.queryRequested = false;
          m.activeOrderKey = b.orderId();
          m.activeDroneKey = b.droneId();
          m.activeAgentKey = b.agentId();
          var snapshot = MissionConverter.summary(m);
          m.frozenSnapshot = freezeSimulation(snapshot, order.stationId());
          missions.insert(m);
          audit.record(Actor.id(), "MISSION_ASSIGNED", missionId);
          return snapshot;
        });
  }

  private String freezeSimulation(MissionSummary mission, String stationId) {
    var station = devices.requireStation(stationId);
    return Json.write(
        Map.of(
            "mission",
            mission,
            "simulation_origin",
            Map.of(
                "station_id", station.stationId(),
                "latitude_deg", station.latitudeDeg(),
                "longitude_deg", station.longitudeDeg())));
  }

  @Override
  public MissionSummary get(String id) {
    var e = require(id);
    Actor.owner(e.userId);
    return MissionConverter.summary(e);
  }

  @Override
  public MissionDetail detail(String id) {
    var e = require(id);
    Actor.owner(e.userId);
    return new MissionDetail(
        e.missionId,
        e.orderId,
        e.droneId,
        e.agentId,
        MissionStatus.valueOf(e.status),
        e.targetLatitudeDeg,
        e.targetLongitudeDeg,
        e.targetAprilTagId,
        e.configVersion,
        e.lastEventSequence,
        e.version,
        e.createdAt,
        e.updatedAt,
        e.startCommandId,
        e.isReconciliationRequired,
        e.hasEventGap);
  }

  @Override
  public MissionPage list(long p, long s, String sort, String dir, MissionStatus status) {
    Actor.current();
    long offset = Checks.offset(p, s);
    if (!Set.of("created_at", "updated_at", "status").contains(sort)
        || !Set.of("asc", "desc").contains(dir)) throw new BusinessException(400, "INVALID_SORT");
    var q = new QueryWrapper<MissionEntity>();
    if (Actor.userOnly()) q.eq("user_id", Actor.id());
    if (status != null) q.eq("status", status.name());
    long n = missions.selectCount(q);
    q.orderBy(true, "asc".equals(dir), sort, "mission_id").last("LIMIT " + s + " OFFSET " + offset);
    return new MissionPage(
        missions.selectList(q).stream().map(MissionConverter::summary).toList(),
        p,
        s,
        n,
        Checks.pages(n, s));
  }

  @Override
  @Transactional
  public CommandSummary start(String id, String key, MissionActionRequest b) {
    Actor.require(RoleCode.OPERATOR);
    return audit.once(
        "/api/v1/missions/" + id + "/start",
        key,
        b,
        202,
        CommandSummary.class,
        () -> {
          audit.lockDispatch();
          var m = require(id);
          Checks.text(b.reason(), 500);
          Checks.version(m.version, b.expectedVersion());
          if (m.isReconciliationRequired || m.hasEventGap)
            throw BusinessException.conflict("RECONCILIATION_REQUIRED");
          if (m.startCommandId != null)
            throw BusinessException.conflict("MISSION_START_ALREADY_ACCEPTED");
          if (!m.status.equals(MissionStatus.ASSIGNED.name()))
            throw BusinessException.conflict("STATE_TRANSITION_NOT_ALLOWED");
          devices.requireStartable(m.agentId, m.droneId, m.missionId);
          // Only unstarted legacy tasks may acquire an origin from the current station.
          if (!Json.tree(m.frozenSnapshot).has("simulation_origin"))
            m.frozenSnapshot =
                freezeSimulation(
                    Json.read(m.frozenSnapshot, MissionSummary.class),
                    orders.get(m.orderId).stationId());
          var c = enqueue(m, "MISSION_START", b.reason());
          m.startCommandId = c.commandId;
          save(m, m.version);
          audit.record(Actor.id(), "MISSION_START_ACCEPTED", id);
          return MissionConverter.command(c);
        });
  }

  @Override
  @Transactional
  public CommandSummary abort(String id, String key, MissionActionRequest b) {
    Actor.require(RoleCode.OPERATOR);
    return audit.once(
        "/api/v1/missions/" + id + "/abort",
        key,
        b,
        202,
        CommandSummary.class,
        () -> {
          audit.lockDispatch();
          var m = require(id);
          Checks.text(b.reason(), 500);
          Checks.version(m.version, b.expectedVersion());
          if (m.isReconciliationRequired || m.hasEventGap)
            throw BusinessException.conflict("RECONCILIATION_REQUIRED");
          if (m.startCommandId == null || StateMachines.terminal("MissionStatus", m.status))
            throw BusinessException.conflict("NO_EXECUTING_MISSION");
          if (!StateMachines.allows("MissionStatus", m.status, "ABORTED")
              && !StateMachines.allows("MissionStatus", m.status, "FAILED"))
            throw BusinessException.conflict("STATE_TRANSITION_NOT_ALLOWED");
          if (commands.selectCount(
                  new QueryWrapper<CommandEntity>()
                      .eq("mission_id", id)
                      .eq("command_type", "MISSION_ABORT")
                      .notIn("status", "REJECTED", "FAILED", "SUCCEEDED", "TIMED_OUT"))
              > 0) throw BusinessException.conflict("ABORT_ALREADY_REQUESTED");
          devices.requireStartable(m.agentId, m.droneId, m.missionId);
          var c = enqueue(m, "MISSION_ABORT", b.reason());
          audit.record(Actor.id(), "MISSION_ABORT_ACCEPTED", id);
          return MissionConverter.command(c);
        });
  }

  @Override
  public CommandSummary command(String id) {
    Actor.require(RoleCode.OPERATOR, RoleCode.ADMIN);
    var c = commands.selectById(id);
    if (c == null) throw BusinessException.missing();
    return MissionConverter.command(c);
  }

  private CommandEntity enqueue(MissionEntity m, String type, String reason) {
    var c = new CommandEntity();
    c.commandId = id();
    c.messageId = id();
    c.missionId = m.missionId;
    c.agentId = m.agentId;
    c.droneId = m.droneId;
    c.commandType = type;
    c.status = CommandStatus.CREATED.name();
    c.message = "PERSISTED_NOT_EXECUTED";
    c.issuedAt = Checks.now();
    c.updatedAt = c.issuedAt;
    c.expiresAt = c.issuedAt.plusSeconds(commandSeconds);
    // STATE_QUERY omits mission_id: existing Agent validates per-mission versions before queries.
    boolean query = type.equals("STATE_QUERY");
    var frozen = type.equals("MISSION_START") ? Json.tree(m.frozenSnapshot) : null;
    var payload =
        new MissionCommand(
            c.commandId,
            type,
            c.issuedAt,
            c.expiresAt,
            m.version,
            m.configVersion,
            frozen == null ? null : frozen.get("mission"),
            reason,
            frozen == null ? null : frozen.get("simulation_origin"));
    var envelope =
        new MessageEnvelope(
            "1.0.0",
            c.messageId,
            "MissionCommand",
            c.issuedAt,
            "SERVER",
            null,
            id(),
            m.agentId,
            m.droneId,
            query ? null : m.missionId,
            Json.tree(Json.write(payload)));
    var o = new OutboxEntity();
    o.messageId = c.messageId;
    o.commandId = c.commandId;
    o.envelopeJson = Json.write(envelope);
    o.deliveryStatus = "PENDING";
    o.attempts = 0;
    o.expiresAt = c.expiresAt;
    o.createdAt = c.issuedAt;
    commands.insert(c);
    outbox.insert(o);
    return c;
  }

  @Override
  @Transactional
  public OrderSummary cancelOrder(String orderId, String key, OrderActionRequest b) {
    Actor.require(RoleCode.USER, RoleCode.OPERATOR);
    orders.get(orderId);
    return audit.once(
        "/api/v1/orders/" + orderId + "/cancel",
        key,
        b,
        200,
        OrderSummary.class,
        () -> {
          audit.lockDispatch();
          var order = orders.get(orderId);
          Checks.version(order.version(), b.expectedVersion());
          if (order.activeMissionId() != null) {
            var m = require(order.activeMissionId());
            if (m.startCommandId != null
                || m.isReconciliationRequired
                || !"ASSIGNED".equals(m.status))
              throw BusinessException.conflict("CANCELLATION_UNSAFE_AFTER_START");
            Checks.transition("MissionStatus", m.status, "ABORTED");
            long old = m.version;
            m.status = "ABORTED";
            m.version++;
            m.updatedAt = Checks.now();
            release(m);
            save(m, old);
            audit.record(Actor.id(), "MISSION_CANCELLED_BEFORE_COMMAND", m.missionId);
          }
          return orders.cancelReserved(orderId, b);
        });
  }

  private void release(MissionEntity m) {
    if (m.isReconciliationRequired || m.hasEventGap) return;
    if (m.startCommandId != null
        && !"SUCCEEDED".equals(commands.selectById(m.startCommandId).status)) return;
    devices.release(m.agentId, m.missionId);
    m.activeOrderKey = null;
    m.activeDroneKey = null;
    m.activeAgentKey = null;
  }

  @Override
  public List<MissionEvent> events(String id, long after, long limit) {
    get(id);
    if (after < 0 || limit < 1 || limit > 100)
      throw new BusinessException(400, "INVALID_EVENT_WINDOW");
    return events
        .selectList(
            new QueryWrapper<EventEntity>()
                .eq("mission_id", id)
                .gt("sequence", after)
                .orderByAsc("sequence")
                .last("LIMIT " + limit))
        .stream()
        .map(MissionConverter::event)
        .toList();
  }

  private void verifyBinding(MissionEntity m, MessageEnvelope e) {
    if (!m.agentId.equals(e.agentId()) || !m.droneId.equals(e.droneId()))
      throw new BusinessException(400, "MISSION_BINDING_MISMATCH");
  }

  private void requireReconciliation(MissionEntity m, String reason) {
    if (m.isReconciliationRequired) return;
    m.isReconciliationRequired = true;
    devices.reconcile(m.agentId);
    audit.record("AGENT", reason, m.missionId);
  }

  private void query(MissionEntity m) {
    if (!m.queryRequested) {
      enqueue(m, "STATE_QUERY", "RECONCILIATION_SNAPSHOT");
      m.queryRequested = true;
    }
  }

  @Override
  @Transactional
  public void acceptEvent(MessageEnvelope envelope, MissionEventPayload p) {
    audit.lockDispatch();
    var m = require(envelope.missionId());
    verifyBinding(m, envelope);
    if (m.startCommandId == null) throw new BusinessException(400, "UNSOLICITED_EXECUTION");
    var start = commands.selectById(m.startCommandId);
    if (!Objects.equals(envelope.correlationId(), start.messageId)
        || !Boolean.TRUE.equals(p.isSimulated())
        || p.occurredAt().isBefore(start.issuedAt)
        || p.occurredAt().isAfter(Checks.now().plusSeconds(5)))
      throw new BusinessException(400, "INVALID_EXECUTION_EVIDENCE");
    var existing =
        events.selectOne(
            new QueryWrapper<EventEntity>()
                .eq("mission_id", m.missionId)
                .eq("sequence", p.sequence()));
    if (existing != null) {
      if (!existing.eventId.equals(p.eventId())
          || !Objects.equals(existing.eventType, p.eventType())
          || !Objects.equals(existing.fromState, p.fromState())
          || !Objects.equals(existing.toState, p.toState())) {
        requireReconciliation(m, "EVENT_SEQUENCE_CONFLICT");
        save(m, m.version);
      }
      return;
    }
    var e = new EventEntity();
    e.eventId = p.eventId();
    e.missionId = m.missionId;
    e.sequence = p.sequence();
    e.eventType = p.eventType();
    e.fromState = p.fromState();
    e.toState = p.toState();
    e.reason = p.reason();
    e.occurredAt = p.occurredAt();
    e.source = "AGENT";
    e.isSimulated = true;
    e.messageId = envelope.messageId();
    events.insert(e);
    long originalVersion = m.version;
    while (true) {
      var next =
          events.selectOne(
              new QueryWrapper<EventEntity>()
                  .eq("mission_id", m.missionId)
                  .eq("sequence", m.lastEventSequence + 1));
      if (next == null) break;
      if (!apply(m, next)) break;
    }
    var max =
        events.selectOne(
            new QueryWrapper<EventEntity>()
                .eq("mission_id", m.missionId)
                .orderByDesc("sequence")
                .last("LIMIT 1"));
    m.hasEventGap = max != null && max.sequence > m.lastEventSequence;
    compareSnapshot(m);
    if (m.hasEventGap) query(m);
    if (StateMachines.terminal("MissionStatus", m.status)) release(m);
    save(m, originalVersion);
  }

  private boolean apply(MissionEntity m, EventEntity e) {
    if (e.eventType.equals("STATE_CHANGED")) {
      if (!Objects.equals(m.status, e.fromState)
          || !StateMachines.allows("MissionStatus", m.status, e.toState)) {
        requireReconciliation(m, "ILLEGAL_EXECUTION_TRANSITION");
        return false;
      }
      if ("DELIVERED".equals(e.toState)) {
        if (!"DROP".equals(e.fromState)) {
          requireReconciliation(m, "DELIVERY_EVIDENCE_REQUIRED");
          return false;
        }
        var d = new DeliveryEntity();
        d.deliveryEventId = id();
        d.missionId = m.missionId;
        d.commandId = m.startCommandId;
        d.eventId = e.eventId;
        d.idempotencyKey = m.missionId + ":DROP";
        d.evidenceType = "VALIDATED_AGENT_SIMULATION_EVENT";
        d.status = "SUCCESS";
        d.occurredAt = e.occurredAt;
        deliveries.insert(d);
      }
      if ("COMPLETED".equals(e.toState)
          && deliveries.selectCount(
                  new QueryWrapper<DeliveryEntity>().eq("mission_id", m.missionId))
              != 1) {
        requireReconciliation(m, "DELIVERY_EVIDENCE_REQUIRED");
        return false;
      }
      m.status = e.toState;
      m.version++;
      if (Set.of("FAILED", "ABORTED").contains(m.status))
        requireReconciliation(m, "EXECUTION_FAILED_OR_ABORTED");
      orders.executionFact(m.orderId, m.missionId, MissionStatus.valueOf(m.status));
    } else if (e.eventType.equals("MISSION_ACCEPTED")) {
      if (m.lastEventSequence != 0
          || !"ASSIGNED".equals(m.status)
          || e.fromState != null
          || !"ASSIGNED".equals(e.toState)) {
        requireReconciliation(m, "INVALID_ACCEPTED_EVENT");
        return false;
      }
    } else if (Set.of("RECONCILIATION_REQUIRED", "TRANSITION_REJECTED").contains(e.eventType)) {
      if (!Objects.equals(m.status, e.fromState) || !Objects.equals(m.status, e.toState)) {
        requireReconciliation(m, "INVALID_SAME_STATE_EVENT");
        return false;
      }
      requireReconciliation(m, e.eventType);
    } else {
      requireReconciliation(m, "UNKNOWN_EXECUTION_EVENT");
      return false;
    }
    m.lastEventSequence = e.sequence;
    m.updatedAt = e.occurredAt;
    return true;
  }

  @Override
  @Transactional
  public void acceptAck(MessageEnvelope envelope, CommandAck ack) {
    audit.lockDispatch();
    var c = commands.selectById(ack.commandId());
    if (c == null
        || !Objects.equals(c.agentId, envelope.agentId())
        || !Objects.equals(c.droneId, envelope.droneId())
        || !Objects.equals(c.messageId, envelope.correlationId()))
      throw new BusinessException(400, "COMMAND_BINDING_MISMATCH");
    if (!Objects.equals(
        envelope.missionId(), "STATE_QUERY".equals(c.commandType) ? null : c.missionId))
      throw new BusinessException(400, "COMMAND_BINDING_MISMATCH");
    if (ack.acknowledgedAt().isBefore(c.issuedAt)
        || ack.acknowledgedAt().isAfter(Checks.now().plusSeconds(5)))
      throw new BusinessException(400, "INVALID_ACK_TIME");
    boolean advanced = StateMachines.reachable("CommandStatus", c.status, ack.status().name());
    if (advanced) {
      c.status = ack.status().name();
      c.errorCode = ack.errorCode();
      c.message = ack.message();
      c.updatedAt = ack.acknowledgedAt();
      c.resultPayload = Json.write(ack);
      commands.updateById(c);
    }
    if ("STATE_QUERY".equals(c.commandType) && ack.flightControllerAck() != null)
      snapshots(envelope, ack.flightControllerAck().path("missions"));
    if (advanced
        && !"STATE_QUERY".equals(c.commandType)
        && Set.of("FAILED", "TIMED_OUT", "REJECTED").contains(ack.status().name())) {
      var m = require(c.missionId);
      requireReconciliation(m, "COMMAND_RESULT_UNKNOWN");
      query(m);
      save(m, m.version);
    }
    if (advanced
        && "MISSION_START".equals(c.commandType)
        && ack.status() == CommandStatus.SUCCEEDED) {
      var m = require(c.missionId);
      if ("COMPLETED".equals(m.status)) {
        release(m);
        save(m, m.version);
      }
    }
  }

  @Override
  @Transactional
  public void snapshots(MessageEnvelope e, JsonNode snapshots) {
    audit.lockDispatch();
    if (!snapshots.isArray()) return;
    for (var item : snapshots) {
      var raw = item.path("mission");
      if (!raw.isObject()) continue;
      var s = Json.read(raw.toString(), MissionSummary.class);
      var m = missions.selectById(s.missionId());
      if (m == null) {
        devices.reconcile(e.agentId());
        continue;
      }
      verifyBinding(m, e);
      if (!m.agentId.equals(s.agentId()) || !m.droneId.equals(s.droneId())) {
        requireReconciliation(m, "SNAPSHOT_BINDING_CONFLICT");
        save(m, m.version);
        continue;
      }
      if (!Boolean.TRUE.equals(item.path("is_simulated").asBoolean(false))
          || !m.orderId.equals(s.orderId())
          || !m.configVersion.equals(s.configVersion())
          || m.targetLatitudeDeg.compareTo(s.targetLatitudeDeg()) != 0
          || m.targetLongitudeDeg.compareTo(s.targetLongitudeDeg()) != 0
          || !m.targetAprilTagId.equals(s.targetAprilTagId())) {
        requireReconciliation(m, "SNAPSHOT_BINDING_CONFLICT");
        save(m, m.version);
        continue;
      }
      if (item.path("reconciliation_required").asBoolean(false))
        requireReconciliation(m, "AGENT_RECONCILIATION_REQUIRED");
      if (m.reportedSnapshot == null
          || s.lastEventSequence()
              >= Json.read(m.reportedSnapshot, MissionSummary.class).lastEventSequence())
        m.reportedSnapshot = Json.write(s);
      compareSnapshot(m);
      if (m.hasEventGap) query(m);
      save(m, m.version);
    }
  }

  private void compareSnapshot(MissionEntity m) {
    if (m.reportedSnapshot == null) return;
    var s = Json.read(m.reportedSnapshot, MissionSummary.class);
    if (s.lastEventSequence() > m.lastEventSequence) {
      m.hasEventGap = true;
    } else if (s.lastEventSequence().equals(m.lastEventSequence)
        && (s.version() != m.version.longValue() || !s.status().name().equals(m.status)))
      requireReconciliation(m, "SNAPSHOT_VERSION_CONFLICT");
  }

  @Override
  @Transactional
  public MessageEnvelope claimForPublish() {
    audit.lockDispatch();
    for (var expired :
        commands.selectList(
            new QueryWrapper<CommandEntity>()
                .in("status", "CREATED", "SENT")
                .lt("expires_at", Checks.now())
                .last("LIMIT 20"))) {
      if (StateMachines.reachable("CommandStatus", expired.status, "TIMED_OUT")) {
        expired.status = "TIMED_OUT";
        expired.errorCode = "BUSINESS_ACK_TIMEOUT";
        expired.updatedAt = Checks.now();
        commands.updateById(expired);
        if (!"STATE_QUERY".equals(expired.commandType)) {
          var unknown = require(expired.missionId);
          requireReconciliation(unknown, "BUSINESS_ACK_TIMEOUT");
          query(unknown);
          save(unknown, unknown.version);
        }
      }
    }
    var o =
        outbox.selectOne(
            new QueryWrapper<OutboxEntity>()
                .eq("delivery_status", "PENDING")
                .orderByAsc("created_at", "message_id")
                .last("LIMIT 1"));
    if (o == null) return null;
    var c = commands.selectById(o.commandId);
    var m = require(c.missionId);
    if (o.expiresAt.isBefore(Checks.now())
        || !"STATE_QUERY".equals(c.commandType) && m.isReconciliationRequired) {
      o.deliveryStatus = "HELD";
      outbox.updateById(o);
      if (!StateMachines.terminal("CommandStatus", c.status)) {
        c.status = "TIMED_OUT";
        c.errorCode = "COMMAND_EXPIRED_OR_UNCERTAIN";
        c.updatedAt = Checks.now();
        commands.updateById(c);
      }
      if (!"STATE_QUERY".equals(c.commandType)) {
        requireReconciliation(m, "COMMAND_NOT_CONFIRMED");
        query(m);
        save(m, m.version);
      }
      return null;
    }
    o.deliveryStatus = "IN_FLIGHT";
    o.attempts++;
    o.attemptedAt = Checks.now();
    outbox.updateById(o);
    return Json.read(o.envelopeJson, MessageEnvelope.class);
  }

  @Override
  @Transactional
  public void published(String messageId) {
    audit.lockDispatch();
    var o = outbox.selectById(messageId);
    if (o == null) return;
    o.deliveryStatus = "PUBLISHED";
    o.publishedAt = Checks.now();
    outbox.updateById(o);
    var c = commands.selectById(o.commandId);
    if ("CREATED".equals(c.status)) {
      c.status = "SENT";
      c.updatedAt = Checks.now();
      commands.updateById(c);
    }
  }

  @Override
  @Transactional
  public void publishUnknown(String messageId) {
    audit.lockDispatch();
    var o = outbox.selectById(messageId);
    if (o == null) return;
    o.deliveryStatus = "HELD";
    outbox.updateById(o);
    var c = commands.selectById(o.commandId);
    if (!"STATE_QUERY".equals(c.commandType)) {
      var m = require(c.missionId);
      requireReconciliation(m, "MQTT_PUBLICATION_UNKNOWN");
      query(m);
      save(m, m.version);
    }
  }

  @Override
  @Transactional
  public void recover() {
    audit.lockDispatch();
    for (var m :
        missions.selectList(
            new QueryWrapper<MissionEntity>()
                .isNotNull("active_order_key")
                .isNotNull("start_command_id"))) {
      requireReconciliation(m, "SERVER_RESTART_NO_ACTION_REPLAY");
      query(m);
      save(m, m.version);
    }
    for (var o :
        outbox.selectList(
            new QueryWrapper<OutboxEntity>().in("delivery_status", "PENDING", "IN_FLIGHT"))) {
      if (!"STATE_QUERY".equals(commands.selectById(o.commandId).commandType)) {
        o.deliveryStatus = "HELD";
        outbox.updateById(o);
      }
    }
  }
}
