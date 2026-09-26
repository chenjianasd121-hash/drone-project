package com.cloudwing.server.exception.entity;

import java.time.Instant;

// Read-only monitoring projection; no cross-module entities or writes.
public class ObservationEntity {
  public String missionId;
  public String orderId;
  public String droneId;
  public String agentId;
  public String missionStatus;
  public Instant missionCreatedAt;
  public String activeMissionId;
  public String orderNo;
  public String stationName;
  public String nodeName;
  public String droneName;
  public String flightControllerType;
  public String agentStatus;
  public Instant lastHeartbeatAt;
  public Instant heartbeatValidUntil;
  public Instant healthAt;
  public Boolean isHealthy;
  public Boolean missionReconciliation;
  public Boolean agentReconciliation;
  public Boolean hasEventGap;
  public Instant capturedAt;
  public String payloadJson;
  public String telemetryMessageId;
  public String eventId;
  public String eventType;
  public String fromState;
  public String reason;
  public Instant occurredAt;
  public Boolean eventSimulated;
}
