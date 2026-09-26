package com.cloudwing.server.device.converter;

import com.cloudwing.server.device.entity.*;
import com.cloudwing.server.generated.model.*;

public final class DeviceConverter {
  private DeviceConverter() {}

  public static DeliveryStation station(StationEntity e) {
    return new DeliveryStation(e.stationId, e.stationName, e.latitudeDeg, e.longitudeDeg, e.status);
  }

  public static DeliveryNode node(NodeEntity e) {
    return new DeliveryNode(
        e.nodeId, e.nodeName, e.stationId, e.latitudeDeg, e.longitudeDeg, e.aprilTagId, e.status);
  }

  public static AdminStationSummary adminStation(StationEntity e) {
    return new AdminStationSummary(
        e.stationId,
        e.stationName,
        e.latitudeDeg,
        e.longitudeDeg,
        e.status,
        e.version,
        e.createdAt,
        e.updatedAt);
  }

  public static AdminNodeSummary adminNode(NodeEntity e) {
    return new AdminNodeSummary(
        e.nodeId,
        e.stationId,
        e.nodeName,
        e.locationDescription,
        e.nodeType,
        e.latitudeDeg,
        e.longitudeDeg,
        e.aprilTagId,
        e.areaLengthMm,
        e.areaWidthMm,
        e.maxPayloadKg,
        e.safetyRadiusM,
        e.status,
        e.remark,
        e.version,
        e.createdAt,
        e.updatedAt);
  }

  public static AgentSummary agent(BindingEntity e, boolean online, boolean healthy) {
    boolean busy = e.activeMissionId != null || "BUSY".equals(e.status);
    boolean recon = Boolean.TRUE.equals(e.isReconciliationRequired);
    boolean enabled = Boolean.TRUE.equals(e.isEnabled);
    AgentStatus status =
        !enabled
            ? AgentStatus.DISABLED
            : !online ? AgentStatus.OFFLINE : busy ? AgentStatus.BUSY : AgentStatus.ONLINE;
    return new AgentSummary(
        e.agentId,
        e.droneId,
        e.agentVersion,
        status,
        e.lastHeartbeatAt,
        e.configVersion,
        e.activeMissionId,
        online,
        busy,
        recon,
        online && healthy && enabled && !busy && !recon);
  }

  public static DroneSummary drone(DroneEntity e, AgentSummary a) {
    DroneStatus status =
        !e.isEnabled
            ? DroneStatus.DISABLED
            : !a.isOnline()
                ? DroneStatus.OFFLINE
                : a.isBusy() ? DroneStatus.ASSIGNED : DroneStatus.AVAILABLE;
    return new DroneSummary(
        e.droneId,
        e.droneName,
        e.model,
        e.flightControllerType,
        status,
        a.agentId(),
        a.activeMissionId(),
        a.isOnline(),
        a.isBusy(),
        a.isReconciliationRequired(),
        e.isEnabled && a.canAssign());
  }

  public static AdminAgentSummary adminAgent(BindingEntity e, boolean online, boolean healthy) {
    AgentSummary summary = agent(e, online, healthy);
    return new AdminAgentSummary(
        e.agentId,
        e.agentName,
        e.agentIdentifier,
        e.agentType,
        e.droneId,
        e.agentVersion,
        e.configVersion,
        e.protocol,
        summary.status(),
        e.activeMissionId,
        e.lastHeartbeatAt,
        e.isEnabled,
        online,
        healthy,
        e.isReconciliationRequired,
        e.remark,
        e.version,
        e.createdAt,
        e.updatedAt);
  }

  public static AdminDroneSummary adminDrone(DroneEntity e, AgentSummary agent) {
    boolean online = agent != null && agent.isOnline();
    DroneStatus status =
        !Boolean.TRUE.equals(e.isEnabled)
            ? DroneStatus.DISABLED
            : agent == null || !online
                ? DroneStatus.OFFLINE
                : agent.isBusy() ? DroneStatus.ASSIGNED : DroneStatus.AVAILABLE;
    return new AdminDroneSummary(
        e.droneId,
        e.droneName,
        e.serialNumber,
        e.model,
        e.flightControllerType,
        e.deviceSource,
        e.stationId,
        agent == null ? null : agent.agentId(),
        agent == null ? null : agent.activeMissionId(),
        e.isEnabled,
        online,
        status,
        e.maxPayloadKg,
        e.enduranceMinutes,
        e.maxRangeKm,
        e.remark,
        e.version,
        e.createdAt,
        e.updatedAt);
  }
}
