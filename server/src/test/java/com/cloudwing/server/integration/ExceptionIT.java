package com.cloudwing.server.integration;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.cloudwing.server.CloudWingApplication;
import com.cloudwing.server.agent.service.AgentService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.exception.service.ExceptionService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.service.MissionService;
import com.cloudwing.server.order.service.OrderService;
import com.cloudwing.server.security.TokenService;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(
    classes = CloudWingApplication.class,
    properties = {
      "cloudwing.mqtt-enabled=false",
      "cloudwing.exception-detection-enabled=false",
      "spring.flyway.enabled=true"
    })
@AutoConfigureMockMvc
class ExceptionIT {
  @DynamicPropertySource
  static void database(DynamicPropertyRegistry r) {
    String url = System.getenv("CLOUDWING_TEST_DB_URL");
    if (url == null
        || !url.matches("jdbc:mysql://127\\.0\\.0\\.1:[0-9]+/cloudwing_test_[a-z0-9_]+\\?.*"))
      throw new IllegalStateException("An isolated REAL MySQL database is required");
    r.add("spring.datasource.url", () -> url);
    r.add(
        "spring.datasource.username",
        () -> Objects.requireNonNull(System.getenv("CLOUDWING_TEST_DB_USERNAME")));
    r.add(
        "spring.datasource.password",
        () -> Objects.requireNonNull(System.getenv("CLOUDWING_TEST_DB_PASSWORD")));
    r.add("cloudwing.jwt-secret", () -> UUID.randomUUID().toString() + UUID.randomUUID());
    r.add("cloudwing.mqtt-client-id", () -> "exception-it-no-mqtt");
  }

  @Autowired JdbcTemplate db;
  @Autowired ExceptionService exceptions;
  @Autowired MissionService missions;
  @Autowired OrderService orders;
  @Autowired AgentService agent;
  @Autowired TokenService tokens;
  @Autowired MockMvc http;
  String id, user, operator, other, admin, drone, binding, station, node;
  MissionSummary mission;

  private String key() {
    return UUID.randomUUID().toString();
  }

  private void as(String who, RoleCode role) {
    SecurityContextHolder.getContext()
        .setAuthentication(
            new UsernamePasswordAuthenticationToken(
                new CurrentUser(who, who, List.of(role)), null, List.of()));
  }

  @BeforeEach
  void fixture() {
    id = "ex-it-" + key().substring(0, 10);
    user = id + "-u";
    operator = id + "-op";
    other = id + "-other";
    admin = id + "-admin";
    drone = id + "-d";
    binding = id + "-a";
    station = id + "-s";
    node = id + "-n";
    for (var a :
        Map.of(user, "USER", operator, "OPERATOR", other, "OPERATOR", admin, "ADMIN").entrySet())
      db.update(
          "INSERT INTO user_account(user_id,username,password_hash,display_name,role_code) VALUES (?,?,?,?,?)",
          a.getKey(),
          a.getKey(),
          "unused-isolated-jwt-fixture",
          a.getKey(),
          a.getValue());
    db.update(
        "INSERT INTO delivery_station(station_id,station_name,latitude_deg,longitude_deg,status) VALUES (?, ?,30,114,'ENABLED')",
        station,
        station);
    db.update(
        "INSERT INTO delivery_node(node_id,station_id,node_name,latitude_deg,longitude_deg,april_tag_id,status) VALUES (?, ?, ?,30.01,114.01,?,'ENABLED')",
        node,
        station,
        node,
        Math.abs(UUID.randomUUID().getMostSignificantBits() % 1000000000));
    db.update(
        "INSERT INTO drone(drone_id,drone_name,flight_controller_type) VALUES (?,?,'SimulatedFlightController')",
        drone,
        drone);
    db.update(
        "INSERT INTO drone_agent(agent_id,agent_name,drone_id,agent_version,config_version,status,last_heartbeat_at,heartbeat_valid_until,health_at,is_healthy) VALUES (?,?,?,'test','test-v1','ONLINE',UTC_TIMESTAMP(3),DATE_ADD(UTC_TIMESTAMP(3),INTERVAL 60 SECOND),UTC_TIMESTAMP(3),TRUE)",
        binding,
        binding,
        drone);
    as(user, RoleCode.USER);
    var order =
        orders.create(
            key(),
            new OrderCreateRequest(
                station,
                node,
                "Test recipient",
                "00000000000",
                "Test parcel",
                "SIMULATION",
                1L,
                new BigDecimal("0.100"),
                null));
    as(operator, RoleCode.OPERATOR);
    order =
        orders.confirm(
            order.orderId(),
            key(),
            new OrderActionRequest("isolated exception test", order.version()));
    mission =
        missions.create(
            key(), new MissionCreateRequest(order.orderId(), drone, binding, order.version()));
  }

  @AfterEach
  void cleanup() {
    SecurityContextHolder.clearContext();
  }

  private void telemetry(int battery, Instant at) {
    var payload =
        Json.MAPPER
            .createObjectNode()
            .put("captured_at", at.toString())
            .put("is_simulated", true)
            .put("latitude_deg", 30)
            .put("longitude_deg", 114)
            .put("battery_remaining_pct", battery)
            .put("ground_speed_m_s", 6)
            .put("relative_altitude_m", 28);
    var envelope =
        new MessageEnvelope(
            "1.0.0",
            key(),
            "TelemetryPayload",
            Checks.now(),
            "AGENT",
            null,
            id,
            binding,
            drone,
            mission.missionId(),
            payload);
    agent.receive("cloudwing/drones/" + drone + "/telemetry", Json.write(envelope), false, 0);
  }

  private ExceptionSummary battery() {
    telemetry(28, Checks.now());
    exceptions.scan();
    return exceptions.list(1, 100, null, null, "LOW_BATTERY", mission.missionId()).items().get(0);
  }

  private long count(String table, String column, String value) {
    return db.queryForObject(
        "SELECT COUNT(*) FROM " + table + " WHERE " + column + "=?", Long.class, value);
  }

  @Test
  void acceptedTelemetryIsDeduplicatedAndSourceRemainsImmutable() {
    var e = battery();
    String original = Json.write(exceptions.detail(e.exceptionId()).sourceSnapshot());
    telemetry(12, Checks.now().plusMillis(1));
    exceptions.scan();
    exceptions.scan();
    assertThat(exceptions.list(1, 100, null, null, "LOW_BATTERY", mission.missionId()).total())
        .isEqualTo(1);
    assertThat(Json.write(exceptions.detail(e.exceptionId()).sourceSnapshot())).isEqualTo(original);
    assertThat(exceptions.detail(e.exceptionId()).context().batteryRemainingPct())
        .isEqualByComparingTo("12");
    assertThat(e.isSimulated()).isTrue();
    assertThat(count("command", "mission_id", mission.missionId())).isZero();
  }

  @Test
  void unrelatedTelemetryCannotBecomeThisMissionsAlarmOrCurrentPosition() {
    telemetry(80, Checks.now());
    var payload =
        Json.MAPPER
            .createObjectNode()
            .put("captured_at", Checks.now().plusMillis(1).toString())
            .put("is_simulated", true)
            .put("battery_remaining_pct", 5)
            .put("latitude_deg", 1)
            .put("longitude_deg", 2);
    var envelope =
        new MessageEnvelope(
            "1.0.0",
            key(),
            "TelemetryPayload",
            Checks.now(),
            "AGENT",
            null,
            id,
            binding,
            drone,
            "other-mission",
            payload);
    agent.receive("cloudwing/drones/" + drone + "/telemetry", Json.write(envelope), false, 0);
    exceptions.scan();
    assertThat(exceptions.list(1, 100, null, null, "LOW_BATTERY", mission.missionId()).total())
        .isZero();
    assertThat(
            db.queryForObject(
                "SELECT JSON_EXTRACT(payload_json,'$.battery_remaining_pct') FROM ops_exception_telemetry WHERE mission_id=?",
                String.class,
                mission.missionId()))
        .isEqualTo("80");
    telemetry(20, Checks.now().plusMillis(2));
    assertThat(exceptions.list(1, 100, null, null, "LOW_BATTERY", mission.missionId()).total())
        .isEqualTo(1);
  }

  @Test
  void draftsArePrivateVersionedAndDoNotChangeAlarmState() {
    var e = battery();
    var draft =
        exceptions.draft(
            e.exceptionId(), key(), new ExceptionDraftRequest("MONITOR", "first draft", 0L));
    assertThat(exceptions.detail(e.exceptionId()).draft().note()).isEqualTo("first draft");
    assertThat(exceptions.detail(e.exceptionId()).exception().status()).isEqualTo("PENDING");
    assertThat(exceptions.detail(e.exceptionId()).records()).isEmpty();
    assertThatThrownBy(
            () ->
                exceptions.draft(
                    e.exceptionId(),
                    key(),
                    new ExceptionDraftRequest("MONITOR", "stale overwrite", 0L)))
        .hasMessage("VERSION_CONFLICT");
    as(other, RoleCode.OPERATOR);
    assertThat(exceptions.detail(e.exceptionId()).draft().note()).isEmpty();
    exceptions.draft(e.exceptionId(), key(), new ExceptionDraftRequest(null, "other operator", 0L));
    as(operator, RoleCode.OPERATOR);
    assertThat(exceptions.detail(e.exceptionId()).draft().version()).isEqualTo(draft.version());
    assertThat(exceptions.detail(e.exceptionId()).draft().note()).isEqualTo("first draft");
  }

  @Test
  void recordsRequireConfirmationAreIdempotentAndCloseWithoutChangingMission() {
    var e = battery();
    assertThatThrownBy(
            () ->
                exceptions.record(
                    e.exceptionId(),
                    key(),
                    new ExceptionDispositionRequest("MONITOR", "unchecked", false, 0L)))
        .hasMessage("CONFIRMATION_REQUIRED");
    String key = key();
    var input = new ExceptionDispositionRequest("MONITOR", "verified on site", true, 0L);
    var record = exceptions.record(e.exceptionId(), key, input);
    assertThat(exceptions.record(e.exceptionId(), key, input)).isEqualTo(record);
    assertThat(record.operatorId()).isEqualTo(operator);
    assertThat(exceptions.detail(e.exceptionId()).exception().status()).isEqualTo("PROCESSING");
    assertThat(count("ops_exception_record", "exception_id", e.exceptionId())).isEqualTo(1);
    assertThatThrownBy(() -> exceptions.record(e.exceptionId(), key(), input))
        .hasMessage("VERSION_CONFLICT");
    exceptions.record(
        e.exceptionId(),
        key(),
        new ExceptionDispositionRequest("RESOLVED", "verified safe", true, 1L));
    var closed = exceptions.detail(e.exceptionId());
    assertThat(closed.exception().status()).isEqualTo("CLOSED");
    assertThat(closed.exception().closedAt()).isNotNull();
    assertThat(closed.exception().conditionResolvedAt()).isNull();
    assertThat(missions.detail(mission.missionId()).status()).isEqualTo(MissionStatus.ASSIGNED);
    assertThat(exceptions.stats().closedToday()).isPositive();
    exceptions.scan();
    assertThat(exceptions.list(1, 100, null, null, "LOW_BATTERY", mission.missionId()).total())
        .isEqualTo(1);
    assertThatThrownBy(
            () ->
                exceptions.draft(
                    e.exceptionId(), key(), new ExceptionDraftRequest(null, "late draft", 0L)))
        .hasMessage("EXCEPTION_ALREADY_CLOSED");
  }

  @Test
  void recoveryThenRecurrenceCreatesANewEpisodeAndStaleTelemetryIsNotCurrent() {
    var first = battery();
    telemetry(80, Checks.now().plusMillis(1));
    exceptions.scan();
    assertThat(exceptions.detail(first.exceptionId()).exception().conditionResolvedAt())
        .isNotNull();
    telemetry(20, Checks.now().plusMillis(2));
    exceptions.scan();
    assertThat(exceptions.list(1, 100, null, null, "LOW_BATTERY", mission.missionId()).total())
        .isEqualTo(2);
    db.update(
        "UPDATE ops_exception_telemetry SET captured_at=DATE_SUB(UTC_TIMESTAMP(3),INTERVAL 30 SECOND) WHERE drone_id=?",
        drone);
    assertThat(exceptions.detail(first.exceptionId()).context().telemetryCurrent()).isFalse();
    assertThat(exceptions.detail(first.exceptionId()).context().batteryRemainingPct()).isNull();
    exceptions.scan();
    assertThat(exceptions.list(1, 100, null, null, "LOW_BATTERY", mission.missionId()).total())
        .isEqualTo(2);
  }

  @Test
  void heartbeatHealthAndReconciliationComeFromMonitoringFacts() {
    db.update(
        "UPDATE drone_agent SET last_heartbeat_at=DATE_SUB(UTC_TIMESTAMP(3),INTERVAL 60 SECOND), heartbeat_valid_until=DATE_SUB(UTC_TIMESTAMP(3),INTERVAL 30 SECOND), is_healthy=FALSE, is_reconciliation_required=TRUE WHERE agent_id=?",
        binding);
    exceptions.scan();
    exceptions.scan();
    assertThat(
            exceptions.list(1, 100, null, null, "HEARTBEAT_TIMEOUT", mission.missionId()).total())
        .isEqualTo(1);
    assertThat(exceptions.list(1, 100, null, null, "DEVICE_HEALTH", mission.missionId()).total())
        .isEqualTo(1);
    assertThat(exceptions.list(1, 100, null, null, "RECONCILIATION", mission.missionId()).total())
        .isEqualTo(1);
    assertThat(exceptions.list(1, 100, null, null, "LOW_BATTERY", mission.missionId()).total())
        .isZero();
    db.update(
        "UPDATE drone_agent SET last_heartbeat_at=UTC_TIMESTAMP(3),heartbeat_valid_until=DATE_ADD(UTC_TIMESTAMP(3),INTERVAL 60 SECOND),is_healthy=TRUE,is_reconciliation_required=FALSE WHERE agent_id=?",
        binding);
    exceptions.scan();
    for (var e : exceptions.list(1, 100, null, null, null, mission.missionId()).items())
      assertThat(e.conditionResolvedAt()).isNotNull();
  }

  @Test
  void failureEventsAreIngestedOnceAndKeepOriginalEvidence() {
    var start =
        missions.start(
            mission.missionId(),
            key(),
            new MissionActionRequest("isolated test, MQTT disabled", mission.version()));
    db.update("UPDATE mission SET status='VISION_SEARCH' WHERE mission_id=?", mission.missionId());
    String message =
        db.queryForObject(
            "SELECT message_id FROM command WHERE command_id=?", String.class, start.commandId());
    var payload =
        new MissionEventPayload(
            key(),
            1L,
            "STATE_CHANGED",
            "VISION_SEARCH",
            "FAILED",
            "VISION_SEARCH_TIMEOUT",
            Checks.now(),
            true);
    var envelope =
        new MessageEnvelope(
            "1.0.0",
            key(),
            "MissionEventPayload",
            Checks.now(),
            "AGENT",
            message,
            id,
            binding,
            drone,
            mission.missionId(),
            Json.tree(Json.write(payload)));
    agent.receive(
        "cloudwing/missions/" + mission.missionId() + "/events", Json.write(envelope), false, 1);
    exceptions.scan();
    exceptions.scan();
    var found = exceptions.list(1, 100, null, null, "VISION_FAILURE", mission.missionId());
    assertThat(found.total()).isEqualTo(1);
    assertThat(
            exceptions
                .detail(found.items().get(0).exceptionId())
                .sourceSnapshot()
                .path("evidence")
                .path("event_id")
                .asText())
        .isEqualTo(payload.eventId());
  }

  @Test
  void abortIsAtomicVersionedAndOnlyAcceptsAnAsynchronousCommand() {
    var e = battery();
    missions.start(
        mission.missionId(),
        key(),
        new MissionActionRequest("isolated test, MQTT disabled", mission.version()));
    db.update("UPDATE mission SET status='EN_ROUTE' WHERE mission_id=?", mission.missionId());
    var current = missions.detail(mission.missionId());
    assertThatThrownBy(
            () ->
                exceptions.abort(
                    e.exceptionId(),
                    key(),
                    new ExceptionAbortRequest("verified", true, 0L, current.version() + 10)))
        .hasMessage("VERSION_CONFLICT");
    assertThat(count("ops_exception_record", "exception_id", e.exceptionId())).isZero();
    String key = key();
    var input =
        new ExceptionAbortRequest(
            "safety officer confirmed, simulated test", true, 0L, current.version());
    var result = exceptions.abort(e.exceptionId(), key, input);
    assertThat(exceptions.abort(e.exceptionId(), key, input)).isEqualTo(result);
    assertThat(result.command().status()).isEqualTo(CommandStatus.CREATED);
    assertThat(result.record().commandId()).isEqualTo(result.command().commandId());
    assertThat(result.record().resultStatus()).isEqualTo("PROCESSING");
    assertThat(missions.detail(mission.missionId()).status()).isEqualTo(MissionStatus.EN_ROUTE);
    assertThat(
            db.queryForObject(
                "SELECT COUNT(*) FROM command WHERE mission_id=? AND command_type='MISSION_ABORT'",
                Long.class,
                mission.missionId()))
        .isEqualTo(1);
  }

  @Test
  void concurrentOperatorsCannotOverwriteEachOther() throws Exception {
    var e = battery();
    var pool = Executors.newFixedThreadPool(2);
    try {
      var tasks = new ArrayList<Callable<Boolean>>();
      for (String who : List.of(operator, other))
        tasks.add(
            () -> {
              as(who, RoleCode.OPERATOR);
              try {
                exceptions.record(
                    e.exceptionId(),
                    key(),
                    new ExceptionDispositionRequest("MONITOR", who, true, 0L));
                return true;
              } catch (com.cloudwing.server.common.exception.BusinessException error) {
                assertThat(error.getMessage()).isEqualTo("VERSION_CONFLICT");
                return false;
              } finally {
                SecurityContextHolder.clearContext();
              }
            });
      int successes = 0;
      for (var f : pool.invokeAll(tasks)) if (f.get()) successes++;
      assertThat(successes).isEqualTo(1);
      assertThat(count("ops_exception_record", "exception_id", e.exceptionId())).isEqualTo(1);
    } finally {
      pool.shutdownNow();
    }
  }

  @Test
  void httpRolesUnknownParametersAndForgedOperatorsAreRejected() throws Exception {
    var e = battery();
    String operatorToken = tokens.issue(operator, Checks.now());
    SecurityContextHolder.clearContext();
    http.perform(get("/api/v1/exceptions")).andExpect(status().isUnauthorized());
    for (String who : List.of(user, admin))
      http.perform(
              get("/api/v1/exceptions")
                  .header("Authorization", "Bearer " + tokens.issue(who, Checks.now())))
          .andExpect(status().isForbidden());
    http.perform(get("/api/v1/exceptions/stats").header("Authorization", "Bearer " + operatorToken))
        .andExpect(status().isOk());
    http.perform(
            get("/api/v1/exceptions")
                .param("unknown", "1")
                .header("Authorization", "Bearer " + operatorToken))
        .andExpect(status().isBadRequest());
    http.perform(
            get("/api/v1/exceptions")
                .param("status", "INVALID")
                .header("Authorization", "Bearer " + operatorToken))
        .andExpect(status().isBadRequest());
    http.perform(
            post("/api/v1/exceptions/" + e.exceptionId() + "/records")
                .header("Authorization", "Bearer " + operatorToken)
                .header("Idempotency-Key", key())
                .contentType("application/json")
                .content(
                    "{\"method\":\"MONITOR\",\"note\":\"test\",\"confirmed\":true,\"expected_version\":0,\"operator_id\":\"forged\"}"))
        .andExpect(status().isBadRequest());
    assertThat(count("ops_exception_record", "exception_id", e.exceptionId())).isZero();
  }
}
