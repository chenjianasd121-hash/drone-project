package com.cloudwing.server.agent.service.impl;

import com.cloudwing.server.agent.entity.InboxEntity;
import com.cloudwing.server.agent.mapper.InboxMapper;
import com.cloudwing.server.agent.service.AgentService;
import com.cloudwing.server.audit.service.AuditService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.exception.service.ExceptionService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.service.MissionService;
import com.cloudwing.server.telemetry.service.TelemetryService;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.Validator;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AgentServiceImpl implements AgentService {
  private final InboxMapper inbox;
  private final MissionService missions;
  private final DeviceService devices;
  private final TelemetryService telemetry;
  private final ExceptionService exceptions;
  private final AuditService audit;
  private final Validator validator;
  private final JsonNode contract;

  public AgentServiceImpl(
      InboxMapper inbox,
      MissionService missions,
      DeviceService devices,
      TelemetryService telemetry,
      ExceptionService exceptions,
      AuditService audit,
      Validator validator)
      throws java.io.IOException {
    this.inbox = inbox;
    this.missions = missions;
    this.devices = devices;
    this.telemetry = telemetry;
    this.exceptions = exceptions;
    this.audit = audit;
    this.validator = validator;
    try (var in = getClass().getResourceAsStream("/contracts/mqtt.json")) {
      contract = Json.MAPPER.readTree(in);
    }
  }

  private <T> T model(String text, Class<T> type) {
    T object = Json.read(text, type);
    if (!validator.validate(object).isEmpty())
      throw new BusinessException(400, "INVALID_MESSAGE_SCHEMA");
    return object;
  }

  private void route(String topic, MessageEnvelope e, boolean retained, int qos) {
    Checks.text(e.messageId(), 64);
    Checks.text(e.agentId(), 64);
    Checks.text(e.droneId(), 64);
    if (!e.schemaVersion().equals(contract.path("schema_version").asText())
        || !"AGENT".equals(e.producer()))
      throw new BusinessException(400, "INVALID_MESSAGE_SOURCE");
    boolean valid = false;
    for (var route : contract.path("topics")) {
      String type =
          route.has("payload")
              ? route.path("payload").asText()
              : route.path("payload_ref").asText().replaceAll(".*/", "");
      if (!"AGENT_TO_SERVER".equals(route.path("direction").asText())
          || !type.equals(e.messageType())) continue;
      String expected =
          route
              .path("name")
              .asText()
              .replace("{agent_id}", e.agentId())
              .replace("{drone_id}", e.droneId())
              .replace("{mission_id}", Objects.toString(e.missionId(), ""));
      valid =
          expected.equals(topic)
              && (!retained || route.path("retained").asBoolean())
              && qos >= route.path("qos").asInt();
    }
    if (!valid) throw new BusinessException(400, "INVALID_MESSAGE_TOPIC");
  }

  @Override
  @Transactional
  public void receive(String topic, String json, boolean retained, int qos) {
    MessageEnvelope e = model(json, MessageEnvelope.class);
    route(topic, e, retained, qos);
    audit.lockDispatch();
    devices.binding(e.agentId(), e.droneId());
    String hash;
    try {
      hash =
          HexFormat.of()
              .formatHex(
                  MessageDigest.getInstance("SHA-256")
                      .digest(Json.write(e).getBytes(StandardCharsets.UTF_8)));
    } catch (java.security.NoSuchAlgorithmException x) {
      throw new IllegalStateException(x);
    }
    var previous = inbox.selectById(e.messageId());
    if (previous != null) {
      if (!previous.payloadHash.equals(hash) || !previous.topic.equals(topic)) {
        devices.reconcile(e.agentId());
        audit.record("AGENT", "MESSAGE_ID_CONFLICT", e.agentId());
      }
      return;
    }
    InboxEntity row = new InboxEntity();
    row.messageId = e.messageId();
    row.messageType = e.messageType();
    row.agentId = e.agentId();
    row.topic = topic;
    row.payloadHash = hash;
    row.envelopeJson = Json.write(e);
    row.receivedAt = Checks.now();
    inbox.insert(row);
    switch (e.messageType()) {
      case "CommandAck" -> missions.acceptAck(e, model(e.payload().toString(), CommandAck.class));
      case "MissionEventPayload" ->
          missions.acceptEvent(e, model(e.payload().toString(), MissionEventPayload.class));
      case "AgentHeartbeat" -> {
        var h = model(e.payload().toString(), AgentHeartbeat.class);
        devices.heartbeat(e, h);
        missions.snapshots(e, h.modules().path("missions"));
      }
      case "HealthPayload" -> {
        var h = model(e.payload().toString(), HealthPayload.class);
        devices.health(e, h);
        missions.snapshots(e, h.modules().path("missions"));
      }
      case "TelemetryPayload" -> {
        var payload = model(e.payload().toString(), TelemetryPayload.class);
        telemetry.accept(e, payload);
        exceptions.observeTelemetry(e, payload);
      }
      default -> throw new BusinessException(400, "UNSUPPORTED_MESSAGE");
    }
  }
}
