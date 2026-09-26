package com.cloudwing.server.exception.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.UpdateWrapper;
import com.cloudwing.server.audit.service.AuditService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.exception.converter.ExceptionConverter;
import com.cloudwing.server.exception.entity.*;
import com.cloudwing.server.exception.mapper.*;
import com.cloudwing.server.exception.service.ExceptionService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.service.MissionService;
import com.cloudwing.server.security.Actor;
import com.fasterxml.jackson.databind.JsonNode;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ExceptionServiceImpl implements ExceptionService {
  private final ExceptionMapper exceptions;
  private final DispositionMapper records;
  private final DraftMapper drafts;
  private final ObservationMapper observations;
  private final TelemetryFactMapper telemetryFacts;
  private final AuditService audit;
  private final MissionService missions;
  private static final Set<String> STATUSES = Set.of("PENDING", "PROCESSING", "CLOSED");
  private static final Set<String> SEVERITIES = Set.of("HIGH", "MEDIUM", "LOW");
  private static final Set<String> TYPES =
      Set.of(
          "LOW_BATTERY",
          "HEARTBEAT_TIMEOUT",
          "VISION_FAILURE",
          "MISSION_FAILURE",
          "DEVICE_HEALTH",
          "RECONCILIATION");
  private static final Set<String> METHODS =
      Set.of("MONITOR", "CONTACT_SAFETY", "RESOLVED", "FALSE_POSITIVE");
  private static final ZoneId ZONE = ZoneId.of("Asia/Shanghai");

  @Value("${cloudwing.offline-seconds}")
  private long offlineSeconds;

  @Value("${cloudwing.exception-battery-warning-pct:30}")
  private BigDecimal warningPct;

  private static void choice(String value, Set<String> allowed) {
    if (value != null && !allowed.contains(value))
      throw new BusinessException(400, "INVALID_PARAMETER");
  }

  private ExceptionEntity require(String id, boolean lock) {
    var e = lock ? exceptions.lock(id) : exceptions.selectById(id);
    if (e == null) throw BusinessException.missing();
    return e;
  }

  private ExceptionEntity editable(String id, Long version) {
    var e = require(id, true);
    Checks.version(e.version, version);
    if ("CLOSED".equals(e.status)) throw BusinessException.conflict("EXCEPTION_ALREADY_CLOSED");
    return e;
  }

  @Override
  public ExceptionPage list(
      long p, long s, String status, String severity, String type, String keyword) {
    Actor.require(RoleCode.OPERATOR);
    long offset = Checks.offset(p, s);
    choice(status, STATUSES);
    choice(severity, SEVERITIES);
    choice(type, TYPES);
    var q = new QueryWrapper<ExceptionEntity>();
    if (status != null) q.eq("status", status);
    if (severity != null) q.eq("severity", severity);
    if (type != null) q.eq("type", type);
    if (keyword != null && !keyword.isBlank()) {
      Checks.text(keyword, 100);
      String term =
          "%" + keyword.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
      q.and(
          w ->
              w.apply("exception_no LIKE {0} ESCAPE '!'", term)
                  .or()
                  .apply("title LIKE {0} ESCAPE '!'", term)
                  .or()
                  .apply("mission_id LIKE {0} ESCAPE '!'", term)
                  .or()
                  .apply("drone_id LIKE {0} ESCAPE '!'", term));
    }
    long total = exceptions.selectCount(q);
    q.orderByDesc("detected_at", "exception_id").last("LIMIT " + s + " OFFSET " + offset);
    return new ExceptionPage(
        exceptions.selectList(q).stream().map(ExceptionConverter::summary).toList(),
        p,
        s,
        total,
        Checks.pages(total, s));
  }

  @Override
  public ExceptionStats stats() {
    Actor.require(RoleCode.OPERATOR);
    var now = Checks.now();
    var day = now.atZone(ZONE).toLocalDate();
    return new ExceptionStats(
        exceptions.selectCount(new QueryWrapper<ExceptionEntity>().eq("status", "PENDING")),
        exceptions.selectCount(
            new QueryWrapper<ExceptionEntity>().eq("severity", "HIGH").ne("status", "CLOSED")),
        exceptions.selectCount(new QueryWrapper<ExceptionEntity>().eq("status", "PROCESSING")),
        exceptions.selectCount(
            new QueryWrapper<ExceptionEntity>()
                .eq("status", "CLOSED")
                .ge("closed_at", day.atStartOfDay(ZONE).toInstant())
                .lt("closed_at", day.plusDays(1).atStartOfDay(ZONE).toInstant())),
        now,
        ZONE.getId());
  }

  private boolean online(ObservationEntity o, Instant now) {
    return !"OFFLINE".equals(o.agentStatus)
        && o.lastHeartbeatAt != null
        && o.lastHeartbeatAt.plusSeconds(offlineSeconds).isAfter(now)
        && o.heartbeatValidUntil != null
        && o.heartbeatValidUntil.isAfter(now);
  }

  private TelemetryPayload currentTelemetry(ObservationEntity o, Instant now) {
    if (!Objects.equals(o.activeMissionId, o.missionId)
        || o.capturedAt == null
        || o.payloadJson == null
        || o.capturedAt.isBefore(o.missionCreatedAt)
        || o.capturedAt.isBefore(now.minusSeconds(15))
        || o.capturedAt.isAfter(now.plusSeconds(5))) return null;
    return Json.read(o.payloadJson, TelemetryPayload.class);
  }

  @Override
  @Transactional
  public void observeTelemetry(MessageEnvelope envelope, TelemetryPayload payload) {
    if (envelope.missionId() == null) return;
    audit.lockDispatch();
    var o = observations.mission(envelope.missionId());
    if (o == null
        || !o.droneId.equals(envelope.droneId())
        || !o.agentId.equals(envelope.agentId())
        || !o.missionId.equals(o.activeMissionId)
        || payload.capturedAt().isBefore(o.missionCreatedAt)) return;
    var previous = telemetryFacts.selectById(o.missionId);
    if (previous != null && !payload.capturedAt().isAfter(previous.capturedAt)) return;
    var fact = new TelemetryFactEntity();
    fact.missionId = o.missionId;
    fact.droneId = o.droneId;
    fact.agentId = o.agentId;
    fact.messageId = envelope.messageId();
    fact.payloadJson = Json.write(payload);
    fact.capturedAt = payload.capturedAt();
    if (previous == null) telemetryFacts.insert(fact);
    else telemetryFacts.updateById(fact);
    o.payloadJson = fact.payloadJson;
    o.capturedAt = fact.capturedAt;
    o.telemetryMessageId = fact.messageId;
    inspectBattery(o, Checks.now());
  }

  private void inspectBattery(ObservationEntity o, Instant now) {
    var t = currentTelemetry(o, now);
    if (t == null || t.batteryRemainingPct() == null) return;
    if (t.batteryRemainingPct().compareTo(warningPct) <= 0)
      signal(
          o,
          "LOW_BATTERY",
          "HIGH",
          o.droneName + " 电量偏低",
          "电量 "
              + t.batteryRemainingPct().stripTrailingZeros().toPlainString()
              + "%（阈值 "
              + warningPct
              + "%）",
          "电量低于任务预警阈值。请结合任务阶段、返航距离和现场情况判断；人工关闭告警不代表电量已经恢复。",
          "TELEMETRY",
          t,
          now,
          false);
    else resolve(o, "LOW_BATTERY", now);
  }

  private String draftId(String id) {
    return UUID.nameUUIDFromBytes((id + "\n" + Actor.id()).getBytes(StandardCharsets.UTF_8))
        .toString();
  }

  @Override
  public ExceptionDetail detail(String id) {
    Actor.require(RoleCode.OPERATOR);
    var e = require(id, false);
    var o = observations.mission(e.missionId);
    if (o == null) throw BusinessException.missing();
    var now = Checks.now();
    var t = currentTelemetry(o, now);
    var context =
        new ExceptionContext(
            o.missionStatus,
            o.orderNo,
            o.stationName,
            o.nodeName,
            o.droneName,
            online(o, now),
            o.lastHeartbeatAt,
            t != null,
            t == null ? null : t.capturedAt(),
            t == null ? null : t.batteryRemainingPct(),
            t == null ? null : t.groundSpeedMS(),
            t == null ? null : t.relativeAltitudeM(),
            t == null ? null : t.latitudeDeg(),
            t == null ? null : t.longitudeDeg());
    var q = new QueryWrapper<DispositionEntity>().eq("exception_id", id);
    long count = records.selectCount(q);
    return new ExceptionDetail(
        ExceptionConverter.summary(e),
        e.riskDescription,
        Json.read(e.sourceSnapshot, JsonNode.class),
        context,
        ExceptionConverter.draft(drafts.selectById(draftId(id))),
        records.selectList(q.orderByDesc("created_at", "record_id").last("LIMIT 20")).stream()
            .map(ExceptionConverter::record)
            .toList(),
        count);
  }

  @Override
  public List<ExceptionDisposition> activity(long limit) {
    Actor.require(RoleCode.OPERATOR);
    if (limit < 1 || limit > 100) throw new BusinessException(400, "INVALID_PARAMETER");
    return records
        .selectList(
            new QueryWrapper<DispositionEntity>()
                .orderByDesc("created_at", "record_id")
                .last("LIMIT " + limit))
        .stream()
        .map(ExceptionConverter::record)
        .toList();
  }

  @Override
  @Transactional
  public ExceptionDraft draft(String id, String key, ExceptionDraftRequest b) {
    Actor.require(RoleCode.OPERATOR);
    return audit.once(
        "/api/v1/exceptions/" + id + "/draft",
        key,
        b,
        200,
        ExceptionDraft.class,
        () -> {
          audit.lockDispatch();
          var e = require(id, true);
          if ("CLOSED".equals(e.status))
            throw BusinessException.conflict("EXCEPTION_ALREADY_CLOSED");
          choice(b.method(), METHODS);
          if (b.note() == null || b.note().length() > 2000)
            throw new BusinessException(400, "INVALID_PARAMETER");
          var d = drafts.selectById(draftId(id));
          Checks.version(d == null ? 0L : d.version, b.expectedVersion());
          boolean insert = d == null;
          if (insert) {
            d = new DraftEntity();
            d.draftId = draftId(id);
            d.exceptionId = id;
            d.operatorId = Actor.id();
            d.version = 0L;
          }
          d.method = b.method();
          d.note = b.note();
          d.version++;
          d.updatedAt = Checks.now();
          if (insert) drafts.insert(d);
          else drafts.updateById(d);
          return ExceptionConverter.draft(d);
        });
  }

  private ExceptionDisposition append(
      ExceptionEntity e, String method, String note, String target, String commandId) {
    e.status = target;
    e.version++;
    if ("CLOSED".equals(target)) e.closedAt = Checks.now();
    exceptions.updateById(e);
    var r = new DispositionEntity();
    r.recordId = UUID.randomUUID().toString();
    r.exceptionId = e.exceptionId;
    r.exceptionTitle = e.title;
    r.operatorId = Actor.id();
    r.operatorName = Actor.current().displayName();
    r.method = method;
    r.note = note.trim();
    r.resultStatus = target;
    r.commandId = commandId;
    r.createdAt = Checks.now();
    records.insert(r);
    var d = drafts.selectById(draftId(e.exceptionId));
    if (d != null) {
      d.method = null;
      d.note = "";
      d.version++;
      d.updatedAt = Checks.now();
      drafts.updateById(d);
    }
    audit.record(Actor.id(), "EXCEPTION_" + method, e.exceptionId);
    return ExceptionConverter.record(r);
  }

  @Override
  @Transactional
  public ExceptionDisposition record(String id, String key, ExceptionDispositionRequest b) {
    Actor.require(RoleCode.OPERATOR);
    return audit.once(
        "/api/v1/exceptions/" + id + "/records",
        key,
        b,
        201,
        ExceptionDisposition.class,
        () -> {
          audit.lockDispatch();
          if (!Boolean.TRUE.equals(b.confirmed()))
            throw new BusinessException(400, "CONFIRMATION_REQUIRED");
          if (b.method() == null) throw new BusinessException(400, "INVALID_PARAMETER");
          choice(b.method(), METHODS);
          Checks.text(b.note(), 2000);
          var e = editable(id, b.expectedVersion());
          var target =
              Set.of("RESOLVED", "FALSE_POSITIVE").contains(b.method()) ? "CLOSED" : "PROCESSING";
          return append(e, b.method(), b.note(), target, null);
        });
  }

  @Override
  @Transactional
  public ExceptionAbortResult abort(String id, String key, ExceptionAbortRequest b) {
    Actor.require(RoleCode.OPERATOR);
    return audit.once(
        "/api/v1/exceptions/" + id + "/abort",
        key,
        b,
        202,
        ExceptionAbortResult.class,
        () -> {
          audit.lockDispatch();
          if (!Boolean.TRUE.equals(b.confirmed()))
            throw new BusinessException(400, "CONFIRMATION_REQUIRED");
          Checks.text(b.reason(), 500);
          var e = editable(id, b.expectedVersion());
          String nestedKey =
              UUID.nameUUIDFromBytes(
                      ("exception:" + id + ":" + key).getBytes(StandardCharsets.UTF_8))
                  .toString();
          var command =
              missions.abort(
                  e.missionId,
                  nestedKey,
                  new MissionActionRequest(b.reason(), b.expectedMissionVersion()));
          var record = append(e, "REQUEST_ABORT", b.reason(), "PROCESSING", command.commandId());
          return new ExceptionAbortResult(command, record);
        });
  }

  private JsonNode snapshot(ObservationEntity o, String kind, Object detail) {
    var root = Json.MAPPER.createObjectNode();
    root.put("source_kind", kind);
    root.put("mission_id", o.missionId);
    root.put("order_id", o.orderId);
    root.put("drone_id", o.droneId);
    root.put("agent_id", o.agentId);
    root.put("mission_status", o.missionStatus);
    if ("TELEMETRY".equals(kind)) root.put("message_id", o.telemetryMessageId);
    root.set("evidence", Json.MAPPER.valueToTree(detail));
    return root;
  }

  private String conditionKey(ObservationEntity o, String type) {
    return type + ":" + o.missionId;
  }

  private void resolve(ObservationEntity o, String type, Instant now) {
    exceptions.update(
        null,
        new UpdateWrapper<ExceptionEntity>()
            .eq("dedup_key", conditionKey(o, type))
            .set("dedup_key", null)
            .set("condition_resolved_at", now));
  }

  private void signal(
      ObservationEntity o,
      String type,
      String severity,
      String title,
      String description,
      String risk,
      String kind,
      Object evidence,
      Instant now,
      boolean event) {
    String dedup = event ? null : conditionKey(o, type);
    var existing =
        event
            ? null
            : exceptions.selectOne(new QueryWrapper<ExceptionEntity>().eq("dedup_key", dedup));
    if (existing != null) {
      existing.lastSeenAt = now;
      if ("HIGH".equals(severity) && !"HIGH".equals(existing.severity)) {
        existing.severity = severity;
        existing.version++;
      }
      exceptions.updateById(existing);
      return;
    }
    var e = new ExceptionEntity();
    e.exceptionId = UUID.randomUUID().toString();
    e.exceptionNo =
        "ALM-"
            + DateTimeFormatter.ofPattern("yyyyMMdd").withZone(ZONE).format(now)
            + "-"
            + e.exceptionId.substring(0, 8).toUpperCase(Locale.ROOT);
    e.type = type;
    e.severity = severity;
    e.status = "PENDING";
    e.title = title;
    e.description = description;
    e.riskDescription = risk;
    e.missionId = o.missionId;
    e.orderId = o.orderId;
    e.droneId = o.droneId;
    e.agentId = o.agentId;
    e.sourceKind = kind;
    e.sourceEventId = event ? o.eventId : null;
    e.sourceSnapshot = Json.write(snapshot(o, kind, evidence));
    e.dedupKey = dedup;
    e.isSimulated =
        event
            ? Boolean.TRUE.equals(o.eventSimulated)
            : "SimulatedFlightController".equals(o.flightControllerType);
    e.detectedAt = event ? o.occurredAt : now;
    e.lastSeenAt = now;
    e.version = 0L;
    exceptions.insert(e);
    audit.record("SYSTEM", "EXCEPTION_DETECTED", e.exceptionId);
  }

  @Override
  @Transactional
  public void scan() {
    audit.lockDispatch();
    var now = Checks.now();
    var active = observations.active();
    if (active.size() > 1000) throw new BusinessException(503, "MONITORING_CAPACITY_LIMIT");
    if (warningPct.signum() <= 0 || warningPct.compareTo(new BigDecimal("100")) > 0)
      throw new IllegalStateException("Invalid exception battery threshold");
    observations.resolveFinished(now);
    for (var o : active) {
      inspectBattery(o, now);
      if (o.lastHeartbeatAt != null) {
        if (!online(o, now)) {
          var evidence = new LinkedHashMap<String, Object>();
          evidence.put("last_heartbeat_at", o.lastHeartbeatAt);
          evidence.put("valid_until", o.heartbeatValidUntil);
          evidence.put("offline_threshold_seconds", offlineSeconds);
          evidence.put("checked_at", now);
          signal(
              o,
              "HEARTBEAT_TIMEOUT",
              "HIGH",
              o.agentId + " 心跳超时",
              "当前任务 Agent 心跳已超过有效期",
              "平台暂时无法确认 Agent 在线状态，不等同于无人机已停止。请核实通信、现场情况和任务状态。",
              "HEARTBEAT",
              evidence,
              now,
              false);
        } else resolve(o, "HEARTBEAT_TIMEOUT", now);
      }
      if (o.healthAt != null && o.healthAt.plusSeconds(offlineSeconds).isAfter(now)) {
        if (!Boolean.TRUE.equals(o.isHealthy))
          signal(
              o,
              "DEVICE_HEALTH",
              "MEDIUM",
              o.droneName + " 设备健康异常",
              "最近健康报告未满足连接或在线条件",
              "设备健康状态异常，请核查飞控连接和 Agent 健康报告，不要仅依据地图位置判断设备正常。",
              "HEALTH",
              Map.of("health_at", o.healthAt, "is_healthy", false),
              now,
              false);
        else resolve(o, "DEVICE_HEALTH", now);
      }
      boolean inconsistent =
          Boolean.TRUE.equals(o.missionReconciliation)
              || Boolean.TRUE.equals(o.agentReconciliation)
              || Boolean.TRUE.equals(o.hasEventGap)
              || !Objects.equals(o.missionId, o.activeMissionId);
      if (inconsistent)
        signal(
            o,
            "RECONCILIATION",
            "HIGH",
            o.droneName + " 任务状态待核对",
            "任务事件、设备绑定或执行快照需要核对",
            "任务状态存在不一致或事件缺口。请先核对原始事件，系统现有控制锁定规则仍然生效。",
            "RECONCILIATION",
            Map.of(
                "mission_reconciliation",
                Boolean.TRUE.equals(o.missionReconciliation),
                "agent_reconciliation",
                Boolean.TRUE.equals(o.agentReconciliation),
                "has_event_gap",
                Boolean.TRUE.equals(o.hasEventGap)),
            now,
            false);
      else resolve(o, "RECONCILIATION", now);
    }
    for (var o : observations.failures()) {
      boolean vision =
          o.fromState != null && o.fromState.startsWith("VISION_")
              || Objects.toString(o.reason, "")
                  .toUpperCase(Locale.ROOT)
                  .matches(".*(VISION|APRILTAG|TAG_NOT_FOUND).*");
      String reason = Objects.toString(o.reason, "任务上报失败，待人工核实");
      var evidence = new LinkedHashMap<String, Object>();
      evidence.put("event_id", o.eventId);
      evidence.put("event_type", o.eventType);
      evidence.put("from_state", o.fromState);
      evidence.put("to_state", "FAILED");
      evidence.put("reason", o.reason);
      evidence.put("occurred_at", o.occurredAt);
      evidence.put("is_simulated", o.eventSimulated);
      signal(
          o,
          vision ? "VISION_FAILURE" : "MISSION_FAILURE",
          "HIGH",
          o.droneName + (vision ? " 视觉识别失败" : " 任务执行失败"),
          reason,
          "Agent 已回传任务失败事件，请核对原始原因、设备状态和现场情况，记录人工处置结果。",
          "MISSION_EVENT",
          evidence,
          now,
          true);
    }
  }
}
