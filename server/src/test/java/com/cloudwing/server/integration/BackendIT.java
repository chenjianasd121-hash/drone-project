package com.cloudwing.server.integration;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import com.cloudwing.server.CloudWingApplication;
import com.cloudwing.server.agent.service.AgentService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.service.MissionService;
import com.cloudwing.server.order.service.OrderService;
import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(
    classes = CloudWingApplication.class,
    properties = {"cloudwing.mqtt-enabled=false", "spring.flyway.enabled=true"})
@AutoConfigureMockMvc
class BackendIT {
  @DynamicPropertySource
  static void database(DynamicPropertyRegistry r) {
    String url = System.getenv("CLOUDWING_TEST_DB_URL");
    if (url == null
        || !url.matches("jdbc:mysql://127\\.0\\.0\\.1:[0-9]+/cloudwing_test_[a-z0-9_]+\\?.*"))
      throw new IllegalStateException(
          "REAL MYSQL test configuration required, never H2 or silently skipped");
    r.add("spring.datasource.url", () -> url);
    r.add(
        "spring.datasource.username",
        () -> Objects.requireNonNull(System.getenv("CLOUDWING_TEST_DB_USERNAME")));
    r.add(
        "spring.datasource.password",
        () -> Objects.requireNonNull(System.getenv("CLOUDWING_TEST_DB_PASSWORD")));
    r.add("cloudwing.jwt-secret", () -> UUID.randomUUID().toString() + UUID.randomUUID());
    r.add("cloudwing.mqtt-client-id", () -> "unit-no-mqtt");
  }

  @Autowired JdbcTemplate db;
  @Autowired OrderService orders;
  @Autowired MissionService missions;
  @Autowired DeviceService devices;
  @Autowired AgentService agent;
  @Autowired PasswordEncoder passwordEncoder;
  @Autowired MockMvc http;
  @Autowired com.cloudwing.server.security.CaptchaService captchas;
  @Autowired com.cloudwing.server.identity.service.IdentityService identity;
  @Autowired com.cloudwing.server.admin.service.AdminService administration;
  String suffix, user, operator, admin, other, station, node, drone, binding, password;

  @BeforeEach
  void fixture() {
    suffix = UUID.randomUUID().toString().substring(0, 12);
    user = "u-" + suffix;
    operator = "op-" + suffix;
    admin = "ad-" + suffix;
    other = "other-" + suffix;
    password = "PassA1" + UUID.randomUUID().toString().substring(0, 10);
    for (var entry :
        Map.of(user, "USER", operator, "OPERATOR", admin, "ADMIN", other, "USER").entrySet())
      db.update(
          "INSERT INTO user_account(user_id,username,password_hash,display_name,role_code) VALUES (?,?,?,?,?)",
          entry.getKey(),
          entry.getKey(),
          passwordEncoder.encode(password),
          entry.getKey(),
          entry.getValue());
    station = "s-" + suffix;
    node = "n-" + suffix;
    drone = "d-" + suffix;
    binding = "a-" + suffix;
    db.update(
        "INSERT INTO delivery_station(station_id,station_name,latitude_deg,longitude_deg,status) VALUES (?,? ,30,114,'ENABLED')",
        station,
        station);
    long tag = Math.abs(UUID.randomUUID().getMostSignificantBits() % 1000000000);
    db.update(
        "INSERT INTO delivery_node(node_id,station_id,node_name,latitude_deg,longitude_deg,april_tag_id,status) VALUES (?,?,?,30.1,114.1,?,'ENABLED')",
        node,
        station,
        node,
        tag);
    device(drone, binding);
    as(user, RoleCode.USER);
  }

  void device(String d, String a) {
    db.update(
        "INSERT INTO drone(drone_id,drone_name,model,flight_controller_type) VALUES (?,?,'SIMULATION','SimulatedFlightController')",
        d,
        d);
    db.update(
        "INSERT INTO drone_agent(agent_id,agent_name,drone_id,agent_version,config_version,status,last_heartbeat_at,heartbeat_valid_until,health_at,is_healthy) VALUES (?,?,?,'test','it-v1','ONLINE',UTC_TIMESTAMP(3),DATE_ADD(UTC_TIMESTAMP(3),INTERVAL 60 SECOND),UTC_TIMESTAMP(3),TRUE)",
        a,
        a,
        d);
  }

  @AfterEach
  void clearIdentity() {
    SecurityContextHolder.clearContext();
  }

  void as(String id, RoleCode role) {
    SecurityContextHolder.getContext()
        .setAuthentication(
            new UsernamePasswordAuthenticationToken(
                new CurrentUser(id, id, List.of(role)), null, List.of()));
  }

  OrderCreateRequest request() {
    return new OrderCreateRequest(
        station,
        node,
        "Simulation recipient",
        "00000000000",
        "Test package",
        "SIMULATION",
        1L,
        new BigDecimal("0.100"),
        null);
  }

  OrderSummary confirmed() {
    as(user, RoleCode.USER);
    var o = orders.create(UUID.randomUUID().toString(), request());
    as(operator, RoleCode.OPERATOR);
    return orders.confirm(
        o.orderId(), UUID.randomUUID().toString(), new OrderActionRequest("test", o.version()));
  }

  MissionSummary assigned() {
    var o = confirmed();
    return missions.create(
        UUID.randomUUID().toString(),
        new MissionCreateRequest(o.orderId(), drone, binding, o.version()));
  }

  CommandSummary start(MissionSummary m) {
    return missions.start(
        m.missionId(), UUID.randomUUID().toString(), new MissionActionRequest("test", m.version()));
  }

  String startMessage(String commandId) {
    return db.queryForObject(
        "SELECT message_id FROM command WHERE command_id=?", String.class, commandId);
  }

  void event(MissionSummary m, String startId, long seq, String type, String from, String to) {
    String eventId = UUID.randomUUID().toString();
    var payload =
        new MissionEventPayload(
            eventId, seq, type, from, to, "test execution fact", Checks.now(), true);
    var e =
        new MessageEnvelope(
            "1.0.0",
            UUID.randomUUID().toString(),
            "MissionEventPayload",
            Checks.now(),
            "AGENT",
            startMessage(startId),
            suffix,
            binding,
            drone,
            m.missionId(),
            Json.tree(Json.write(payload)));
    agent.receive("cloudwing/missions/" + m.missionId() + "/events", Json.write(e), false, 1);
  }

  @Test
  void realMySqlMigrationAndNoImplicitActions() {
    assertThat(db.queryForObject("SELECT VERSION()", String.class)).startsWith("8.");
    assertThat(
            db.queryForObject(
                "SELECT COUNT(*) FROM flyway_schema_history WHERE success=TRUE", Long.class))
        .isPositive();
    var m = assigned();
    assertThat(m.status()).isEqualTo(MissionStatus.ASSIGNED);
    assertThat(m.version()).isEqualTo(1);
    assertThat(m.lastEventSequence()).isZero();
    assertThat(
            db.queryForObject(
                "SELECT COUNT(*) FROM command WHERE mission_id=?", Long.class, m.missionId()))
        .isZero();
  }

  @Test
  void orderDetailReturnsPersistedPackageOnlyToAuthorizedReaders() {
    var order = orders.create(UUID.randomUUID().toString(), request());
    var detail = orders.detail(order.orderId());
    assertThat(detail.recipientName()).isEqualTo("Simulation recipient");
    assertThat(detail.packageQuantity()).isEqualTo(1L);
    assertThat(detail.packageWeightKg()).isEqualByComparingTo("0.100");
    assertThat(Json.write(orders.list(1, 10, "created_at", "desc", null)))
        .doesNotContain("recipient_name", "recipient_phone");
    as(other, RoleCode.USER);
    assertThatThrownBy(() -> orders.detail(order.orderId())).isInstanceOf(BusinessException.class);
    as(operator, RoleCode.OPERATOR);
    assertThat(orders.detail(order.orderId()).recipientPhone()).isEqualTo("00000000000");
  }

  @Test
  void filteredOrdersRespectOwnershipDatesAndLiteralWildcards() {
    var order = orders.create(UUID.randomUUID().toString(), request());
    assertThat(orders.search(1, 10, "created_at", "desc", null, node, null, null).total())
        .isEqualTo(1);
    assertThat(
            orders
                .search(1, 10, "created_at", "desc", OrderStatus.CONFIRMED, node, null, null)
                .total())
        .isZero();
    assertThat(orders.search(1, 10, "created_at", "desc", null, "%", null, null).total()).isZero();
    assertThat(
            orders
                .search(
                    1,
                    10,
                    "created_at",
                    "desc",
                    null,
                    node,
                    order.createdAt().minusSeconds(1),
                    order.createdAt().plusSeconds(1))
                .total())
        .isEqualTo(1);
    assertThatThrownBy(
            () ->
                orders.search(
                    1, 10, "created_at", "desc", null, null, Checks.now(), order.createdAt()))
        .hasMessage("INVALID_DATE_RANGE");
    as(other, RoleCode.USER);
    assertThat(orders.search(1, 10, "created_at", "desc", null, node, null, null).total()).isZero();
  }

  @Test
  void httpMissionDetailExposesAcceptedCommandWithoutChangingMqttSnapshot() {
    var mission = assigned();
    assertThat(missions.detail(mission.missionId()).startCommandId()).isNull();
    var command = start(mission);
    assertThat(missions.detail(mission.missionId()).startCommandId())
        .isEqualTo(command.commandId());
    assertThat(missions.detail(mission.missionId()).hasEventGap()).isFalse();
    assertThat(Json.write(missions.get(mission.missionId())))
        .doesNotContain("start_command_id", "has_event_gap");
    as(other, RoleCode.USER);
    assertThatThrownBy(() -> missions.detail(mission.missionId()))
        .isInstanceOf(BusinessException.class);
  }

  @Test
  void staleVersionsOfflineAndBeforeCommandCancellation() {
    var o = confirmed();
    assertThatThrownBy(
            () ->
                missions.create(
                    UUID.randomUUID().toString(),
                    new MissionCreateRequest(o.orderId(), drone, binding, 0L)))
        .isInstanceOf(BusinessException.class)
        .hasMessage("VERSION_CONFLICT");
    db.update(
        "UPDATE drone_agent SET last_heartbeat_at=DATE_SUB(UTC_TIMESTAMP(3),INTERVAL 1 HOUR) WHERE agent_id=?",
        binding);
    assertThatThrownBy(
            () ->
                missions.create(
                    UUID.randomUUID().toString(),
                    new MissionCreateRequest(o.orderId(), drone, binding, o.version())))
        .hasMessage("DEVICE_NOT_ASSIGNABLE");
    db.update(
        "UPDATE drone_agent SET last_heartbeat_at=UTC_TIMESTAMP(3) WHERE agent_id=?", binding);
    var m =
        missions.create(
            UUID.randomUUID().toString(),
            new MissionCreateRequest(o.orderId(), drone, binding, o.version()));
    var current = orders.get(o.orderId());
    as(user, RoleCode.USER);
    assertThat(
            missions
                .cancelOrder(
                    o.orderId(),
                    UUID.randomUUID().toString(),
                    new OrderActionRequest("cancel", current.version()))
                .status())
        .isEqualTo(OrderStatus.CANCELLED);
    assertThat(
            db.queryForObject(
                "SELECT active_drone_key FROM mission WHERE mission_id=?",
                String.class,
                m.missionId()))
        .isNull();
  }

  @Test
  void concurrentHttpIdempotencyCommitsOneOrder() throws Exception {
    String key = UUID.randomUUID().toString();
    try (varScope scope = new varScope(6)) {
      List<Future<OrderSummary>> results = new ArrayList<>();
      for (int i = 0; i < 6; i++)
        results.add(
            scope.pool.submit(
                () -> {
                  as(user, RoleCode.USER);
                  try {
                    return orders.create(key, request());
                  } finally {
                    clearIdentity();
                  }
                }));
      Set<String> ids = new HashSet<>();
      for (var f : results) ids.add(f.get(20, TimeUnit.SECONDS).orderId());
      assertThat(ids).hasSize(1);
    }
    var modified =
        new OrderCreateRequest(
            station,
            node,
            "Different",
            "000",
            "Test",
            "SIMULATION",
            1L,
            new BigDecimal("0.100"),
            null);
    assertThatThrownBy(() -> orders.create(key, modified)).hasMessage("IDEMPOTENCY_CONFLICT");
  }

  @Test
  void concurrentAssignmentAndDatabaseUniqueKeys() throws Exception {
    var a = confirmed();
    var b = confirmed();
    try (varScope scope = new varScope(2)) {
      var futures =
          List.of(a, b).stream()
              .map(
                  o ->
                      scope.pool.submit(
                          () -> {
                            as(operator, RoleCode.OPERATOR);
                            try {
                              missions.create(
                                  UUID.randomUUID().toString(),
                                  new MissionCreateRequest(
                                      o.orderId(), drone, binding, o.version()));
                              return true;
                            } catch (BusinessException ex) {
                              return false;
                            } finally {
                              clearIdentity();
                            }
                          }))
              .toList();
      int wins = 0;
      for (var f : futures) if (f.get(20, TimeUnit.SECONDS)) wins++;
      assertThat(wins).isEqualTo(1);
    }
    assertThat(
            db.queryForObject(
                "SELECT COUNT(*) FROM mission WHERE active_drone_key=?", Long.class, drone))
        .isEqualTo(1);
    assertThat(
            db.queryForObject(
                "SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema=DATABASE() AND table_name='mission' AND non_unique=0 AND column_name IN ('active_order_key','active_drone_key','active_agent_key')",
                Long.class))
        .isEqualTo(3);
    String mission =
        db.queryForObject(
            "SELECT mission_id FROM mission WHERE active_drone_key=?", String.class, drone);
    assertThatThrownBy(
            () ->
                db.update(
                    "INSERT INTO mission(mission_id,order_id,user_id,drone_id,agent_id,status,target_latitude_deg,target_longitude_deg,target_april_tag_id,config_version,last_event_sequence,version,frozen_snapshot,active_order_key,active_drone_key,active_agent_key,created_at,updated_at) SELECT ?,order_id,user_id,drone_id,agent_id,status,target_latitude_deg,target_longitude_deg,target_april_tag_id,config_version,last_event_sequence,version,frozen_snapshot,active_order_key,active_drone_key,active_agent_key,created_at,updated_at FROM mission WHERE mission_id=?",
                    UUID.randomUUID().toString(),
                    mission))
        .isInstanceOf(org.springframework.dao.DuplicateKeyException.class);
  }

  @Test
  void ackAndPubackNeverCompleteOrderOrRegressBusinessStatus() {
    var m = assigned();
    String key = UUID.randomUUID().toString();
    var action = new MissionActionRequest("test", m.version());
    var c = missions.start(m.missionId(), key, action);
    String msg = startMessage(c.commandId());
    var ack =
        new CommandAck(
            c.commandId(),
            CommandStatus.RECEIVED,
            null,
            "received",
            Checks.now(),
            Json.tree("{\"is_simulated\":true}"));
    var e =
        new MessageEnvelope(
            "1.0.0",
            UUID.randomUUID().toString(),
            "CommandAck",
            Checks.now(),
            "AGENT",
            msg,
            suffix,
            binding,
            drone,
            m.missionId(),
            Json.tree(Json.write(ack)));
    agent.receive("cloudwing/agents/" + binding + "/command-acks", Json.write(e), false, 1);
    agent.receive("cloudwing/agents/" + binding + "/command-acks", Json.write(e), false, 1);
    missions.published(msg);
    assertThat(missions.command(c.commandId()).status()).isEqualTo(CommandStatus.RECEIVED);
    assertThat(missions.start(m.missionId(), key, action).status())
        .isEqualTo(CommandStatus.CREATED);
    assertThat(orders.get(m.orderId()).status()).isEqualTo(OrderStatus.DISPATCHING);
    assertThat(
            db.queryForObject(
                "SELECT COUNT(*) FROM message_inbox WHERE message_id=?", Long.class, e.messageId()))
        .isEqualTo(1);
    assertThatThrownBy(() -> missions.start(m.missionId(), UUID.randomUUID().toString(), action))
        .hasMessage("MISSION_START_ALREADY_ACCEPTED");
  }

  @Test
  void outOfOrderEventsDrainWithoutInventingVersions() {
    var m = assigned();
    var c = start(m);
    event(m, c.commandId(), 2, "STATE_CHANGED", "ASSIGNED", "PREPARING");
    assertThat(missions.get(m.missionId()).version()).isEqualTo(1);
    event(m, c.commandId(), 1, "MISSION_ACCEPTED", null, "ASSIGNED");
    var latest = missions.get(m.missionId());
    assertThat(latest.lastEventSequence()).isEqualTo(2);
    assertThat(latest.version()).isEqualTo(2);
    assertThat(latest.status()).isEqualTo(MissionStatus.PREPARING);
    event(m, c.commandId(), 3, "TRANSITION_REJECTED", "PREPARING", "PREPARING");
    assertThat(missions.get(m.missionId()).version()).isEqualTo(2);
    assertThat(
            db.queryForObject(
                "SELECT is_reconciliation_required FROM mission WHERE mission_id=?",
                Boolean.class,
                m.missionId()))
        .isTrue();
  }

  @Test
  void deliveredFactSurvivesReturnFailureAndRestart() {
    var m = assigned();
    var c = start(m);
    long seq = 1;
    event(m, c.commandId(), seq++, "MISSION_ACCEPTED", null, "ASSIGNED");
    String[] path = {
      "ASSIGNED",
      "PREPARING",
      "TAKEOFF",
      "EN_ROUTE",
      "TARGET_APPROACH",
      "VISION_SEARCH",
      "VISION_ALIGN",
      "HOVER",
      "DROP",
      "DELIVERED",
      "RETURN_HOME",
      "FAILED"
    };
    for (int i = 1; i < path.length; i++)
      event(m, c.commandId(), seq++, "STATE_CHANGED", path[i - 1], path[i]);
    assertThat(orders.get(m.orderId()).status()).isEqualTo(OrderStatus.DELIVERED);
    assertThat(
            db.queryForObject(
                "SELECT COUNT(*) FROM delivery_event WHERE mission_id=?",
                Long.class,
                m.missionId()))
        .isEqualTo(1);
    missions.recover();
    assertThat(
            db.queryForObject(
                "SELECT active_drone_key FROM mission WHERE mission_id=?",
                String.class,
                m.missionId()))
        .isEqualTo(drone);
    assertThat(devices.binding(binding, drone).canAssign()).isFalse();
    assertThat(
            db.queryForObject(
                "SELECT delivery_status FROM command_outbox WHERE command_id=?",
                String.class,
                c.commandId()))
        .isEqualTo("HELD");
  }

  @Test
  void httpSecurityUnknownFieldsAndVersionValidation() throws Exception {
    clearIdentity();
    assertThat(http.perform(get("/api/v1/orders")).andReturn().getResponse().getStatus())
        .isEqualTo(401);
    String userToken = login(user), otherToken = login(other), adminToken = login(admin);
    as(user, RoleCode.USER);
    var o = orders.create(UUID.randomUUID().toString(), request());
    clearIdentity();
    assertThat(
            http.perform(
                    get("/api/v1/orders/" + o.orderId())
                        .header("Authorization", "Bearer " + otherToken))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(404);
    assertThat(
            http.perform(
                    post("/api/v1/orders/" + o.orderId() + "/confirm")
                        .header("Authorization", "Bearer " + adminToken)
                        .header("Idempotency-Key", UUID.randomUUID())
                        .contentType("application/json")
                        .content("{\"reason\":\"test\",\"expected_version\":0}"))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(403);
    assertThat(
            http.perform(
                    get("/api/v1/orders?sort_by=arbitrary")
                        .header("Authorization", "Bearer " + userToken))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(400);
    assertThat(
            http.perform(
                    get("/api/v1/orders?unknown=1").header("Authorization", "Bearer " + userToken))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(400);
    assertThat(
            http.perform(
                    post("/api/v1/orders")
                        .header("Authorization", "Bearer " + userToken)
                        .header("Idempotency-Key", UUID.randomUUID())
                        .contentType("application/json")
                        .content(
                            Json.write(request())
                                .replace("\"remark\":null", "\"user_id\":\"spoof\"")))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(400);
    db.update("UPDATE user_account SET is_enabled=FALSE WHERE user_id=?", user);
    assertThat(
            http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + userToken))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(401);
  }

  @Test
  void realLoginVerificationRolesAndDisabledAccounts() throws Exception {
    clearIdentity();
    for (String name : List.of(operator, admin)) {
      var denied =
          http.perform(
                  post("/api/v1/auth/login")
                      .contentType("application/json")
                      .content(Json.write(new LoginRequest(name, password, "1234", null, null))))
              .andReturn()
              .getResponse();
      assertThat(denied.getStatus()).isEqualTo(400);
      assertThat(denied.getContentAsString()).contains("CAPTCHA_INVALID");
      String token = login(name);
      var me =
          http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + token))
              .andReturn()
              .getResponse();
      assertThat(me.getStatus()).isEqualTo(200);
      assertThat(me.getContentAsString()).contains(name.equals(admin) ? "ADMIN" : "OPERATOR");
    }
    var badSms =
        http.perform(
                post("/api/v1/auth/login")
                    .contentType("application/json")
                    .content(Json.write(new LoginRequest(user, password, "0000", null, null))))
            .andReturn()
            .getResponse();
    assertThat(badSms.getStatus()).isEqualTo(400);
    assertThat(badSms.getContentAsString()).contains("SMS_CODE_INVALID");
    var success =
        http.perform(
                post("/api/v1/auth/login")
                    .contentType("application/json")
                    .content(Json.write(new LoginRequest(user, password, "1234", null, null))))
            .andReturn()
            .getResponse();
    assertThat(success.getStatus()).isEqualTo(200);
    assertThat(success.getHeader("Cache-Control")).isEqualTo("no-store");
    String token = Json.read(success.getContentAsString(), LoginResponse.class).accessToken();
    db.update("UPDATE user_account SET is_enabled=false WHERE user_id=?", user);
    assertThat(
            http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + token))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(401);
    assertThat(
            http.perform(
                    post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content(Json.write(new LoginRequest(user, password, "1234", null, null))))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(401);
  }

  @Test
  void captchaHttpIsPublicNoStoreAndConsumedEvenOnWrongPassword() throws Exception {
    clearIdentity();
    var response =
        http.perform(get("/api/v1/auth/captcha").header("Authorization", "Bearer stale"))
            .andReturn()
            .getResponse();
    assertThat(response.getStatus()).isEqualTo(200);
    assertThat(response.getHeader("Cache-Control")).isEqualTo("no-store");
    var c = Json.read(response.getContentAsString(), CaptchaResponse.class);
    var stored =
        (Map<?, ?>)
            org.springframework.test.util.ReflectionTestUtils.getField(captchas, "challenges");
    String answer =
        org.springframework.test.util.ReflectionTestUtils.invokeMethod(
            stored.get(c.captchaId()), "answer");
    assertThat(response.getContentAsString()).doesNotContain("\"answer\"");
    assertThat(
            http.perform(
                    post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content(
                            Json.write(
                                new LoginRequest(admin, "wrong", null, c.captchaId(), answer))))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(401);
    var replay =
        http.perform(
                post("/api/v1/auth/login")
                    .contentType("application/json")
                    .content(
                        Json.write(new LoginRequest(admin, password, null, c.captchaId(), answer))))
            .andReturn()
            .getResponse();
    assertThat(replay.getStatus()).isEqualTo(400);
    assertThat(replay.getContentAsString()).contains("CAPTCHA_INVALID");
  }

  @Test
  void passwordResetVerifiesPhoneAndChangesTheRealDatabasePassword() throws Exception {
    clearIdentity();
    String phone = unusedPhone();
    String newPassword = "ResetPass123";
    db.update("UPDATE user_account SET phone=? WHERE user_id=?", phone, user);
    var captcha = captchas.create(null);
    var stored =
        (Map<?, ?>)
            org.springframework.test.util.ReflectionTestUtils.getField(captchas, "challenges");
    String answer =
        org.springframework.test.util.ReflectionTestUtils.invokeMethod(
            stored.get(captcha.captchaId()), "answer");
    var verified =
        http.perform(
                post("/api/v1/auth/password-reset/verify")
                    .header("Authorization", "Bearer stale")
                    .contentType("application/json")
                    .content(
                        Json.write(
                            new PasswordResetVerifyRequest(
                                phone, "1234", captcha.captchaId(), answer))))
            .andReturn()
            .getResponse();
    assertThat(verified.getStatus()).isEqualTo(200);
    assertThat(verified.getHeader("Cache-Control")).isEqualTo("no-store");
    var verification = Json.read(verified.getContentAsString(), PasswordResetVerification.class);
    assertThat(verification.phoneMasked())
        .isEqualTo(phone.substring(0, 3) + "****" + phone.substring(7));

    var unchanged =
        http.perform(
                post("/api/v1/auth/password-reset")
                    .contentType("application/json")
                    .content(
                        Json.write(new PasswordResetRequest(verification.resetToken(), password))))
            .andReturn()
            .getResponse();
    assertThat(unchanged.getStatus()).isEqualTo(409);
    assertThat(unchanged.getContentAsString()).contains("PASSWORD_UNCHANGED");

    var reset =
        http.perform(
                post("/api/v1/auth/password-reset")
                    .contentType("application/json")
                    .content(
                        Json.write(
                            new PasswordResetRequest(verification.resetToken(), newPassword))))
            .andReturn()
            .getResponse();
    assertThat(reset.getStatus()).isEqualTo(200);
    assertThat(reset.getHeader("Cache-Control")).isEqualTo("no-store");
    String hash =
        db.queryForObject(
            "SELECT password_hash FROM user_account WHERE user_id=?", String.class, user);
    assertThat(passwordEncoder.matches(password, hash)).isFalse();
    assertThat(passwordEncoder.matches(newPassword, hash)).isTrue();
    assertThat(
            http.perform(
                    post("/api/v1/auth/password-reset")
                        .contentType("application/json")
                        .content(
                            Json.write(
                                new PasswordResetRequest(
                                    verification.resetToken(), "AnotherPass456"))))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(401);
    assertThat(
            http.perform(
                    post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content(Json.write(new LoginRequest(phone, password, "1234", null, null))))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(401);
    assertThat(
            http.perform(
                    post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content(
                            Json.write(new LoginRequest(phone, newPassword, "1234", null, null))))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(200);
  }

  @Test
  void usernameAndPhoneLoginUseSameIdentityForAllRoles() throws Exception {
    for (var account : Map.of(user, "USER", operator, "OPERATOR", admin, "ADMIN").entrySet()) {
      String phone = unusedPhone();
      db.update("UPDATE user_account SET phone=? WHERE user_id=?", phone, account.getKey());
      for (String identifier : List.of(account.getKey(), phone, " " + phone + " ")) {
        String token = login(identifier);
        var response =
            http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + token))
                .andReturn()
                .getResponse();
        assertThat(response.getStatus()).isEqualTo(200);
        var current = Json.read(response.getContentAsString(), CurrentUser.class);
        assertThat(current.userId()).isEqualTo(account.getKey());
        assertThat(current.roles()).containsExactly(RoleCode.valueOf(account.getValue()));
      }
      if (account.getKey().equals(user)) {
        assertThat(
                http.perform(
                        post("/api/v1/auth/login")
                            .contentType("application/json")
                            .content(
                                Json.write(new LoginRequest(phone, password, "1234", null, null))))
                    .andReturn()
                    .getResponse()
                    .getStatus())
            .isEqualTo(200);
      } else {
        assertThat(
                http.perform(
                        post("/api/v1/auth/login")
                            .contentType("application/json")
                            .content(
                                Json.write(new LoginRequest(phone, password, "1234", null, null))))
                    .andReturn()
                    .getResponse()
                    .getStatus())
            .isEqualTo(400);
      }
    }
  }

  @Test
  void phonesAreUniqueAndAmbiguousAliasesNeverSelectAnotherAccount() throws Exception {
    clearIdentity();
    String phone = unusedPhone();
    db.update("UPDATE user_account SET phone=? WHERE user_id=?", phone, user);
    assertThatThrownBy(
            () -> db.update("UPDATE user_account SET phone=? WHERE user_id=?", phone, other))
        .isInstanceOf(org.springframework.dao.DataIntegrityViolationException.class);
    assertThatThrownBy(
            () -> db.update("UPDATE user_account SET phone='invalid' WHERE user_id=?", other))
        .isInstanceOf(org.springframework.dao.DataAccessException.class)
        .hasMessageContaining("chk_user_account_phone");
    db.update("UPDATE user_account SET username=? WHERE user_id=?", phone, other);
    assertThat(
            http.perform(
                    post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content(Json.write(new LoginRequest(phone, password, "1234", null, null))))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(401);
    assertThat(
            http.perform(
                    post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content(Json.write(new LoginRequest(user, password, "1234", null, null))))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(200);
    db.update("UPDATE user_account SET username=? WHERE user_id=?", other, other);
    db.update("UPDATE user_account SET is_enabled=false WHERE user_id=?", user);
    assertThat(
            http.perform(
                    post("/api/v1/auth/login")
                        .contentType("application/json")
                        .content(Json.write(new LoginRequest(phone, password, "1234", null, null))))
                .andReturn()
                .getResponse()
                .getStatus())
        .isEqualTo(401);
  }

  String unusedPhone() {
    String phone;
    do {
      phone =
          "13"
              + String.format(
                  Locale.ROOT,
                  "%09d",
                  Math.floorMod(UUID.randomUUID().getLeastSignificantBits(), 1000000000));
    } while (db.queryForObject(
            "SELECT COUNT(*) FROM user_account WHERE phone=? OR username=?",
            Long.class,
            phone,
            phone)
        != 0);
    return phone;
  }

  @Test
  void registrationCreatesRealAccountsWithConsentAndLogin() throws Exception {
    clearIdentity();
    for (String role : List.of("USER", "OPERATOR")) {
      var body = registrationBody(role);
      var response = register(body);
      assertThat(response.getStatus()).isEqualTo(201);
      assertThat(response.getHeader("Location")).isEqualTo("/api/v1/auth/me");
      var created = Json.read(response.getContentAsString(), LoginResponse.class);
      assertThat(created.roles()).containsExactly(RoleCode.valueOf(role));
      var row = db.queryForMap("SELECT * FROM user_account WHERE user_id=?", created.userId());
      assertThat(row.get("username")).isEqualTo(body.get("phone"));
      assertThat(row.get("phone")).isEqualTo(body.get("phone"));
      assertThat(passwordEncoder.matches("Register123", (String) row.get("password_hash")))
          .isTrue();
      assertThat(row.get("terms_version")).isEqualTo("2026-09-09-v1");
      assertThat(row.get("privacy_version")).isEqualTo("2026-09-09-v1");
      assertThat(row.get("terms_accepted_at")).isNotNull();
      assertThat(row.get(role.equals("USER") ? "preferred_node_id" : "station_id"))
          .isEqualTo(role.equals("USER") ? node : station);
      assertThat(response.getContentAsString())
          .doesNotContain("Register123", "password_hash", "invitation_code");
      String token = login((String) body.get("phone"), "Register123");
      var me =
          http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer " + token))
              .andReturn()
              .getResponse();
      assertThat(Json.read(me.getContentAsString(), CurrentUser.class).userId())
          .isEqualTo(created.userId());
      assertThat(register(body).getStatus()).isEqualTo(409);
    }
  }

  @Test
  void registrationRejectsBadCodesConsentRolesAndLocations() throws Exception {
    clearIdentity();
    var body = registrationBody("USER");
    body.put("agreed", false);
    assertThat(register(body).getContentAsString()).contains("AGREEMENT_REQUIRED");
    body.put("agreed", true);
    body.put("sms_code", "0000");
    assertThat(register(body).getContentAsString()).contains("SMS_CODE_INVALID");
    body.put("sms_code", "1234");
    body.put("terms_version", "obsolete");
    assertThat(register(body).getStatus()).isEqualTo(400);
    body.put("terms_version", "2026-09-09-v1");
    body.put("role", "ADMIN");
    assertThat(register(body).getStatus()).isEqualTo(400);
    body.put("role", "USER");
    body.put("is_enabled", true);
    assertThat(register(body).getStatus()).isEqualTo(400);
    body.remove("is_enabled");
    body.put("preferred_node_id", "missing-node");
    assertThat(register(body).getContentAsString()).contains("REGISTRATION_LOCATION_UNAVAILABLE");
    assertThat(
            db.queryForObject(
                "SELECT COUNT(*) FROM user_account WHERE phone=?", Long.class, body.get("phone")))
        .isZero();
    var operatorBody = registrationBody("OPERATOR");
    operatorBody.put("invitation_code", "bad-code");
    assertThat(register(operatorBody).getStatus()).isEqualTo(403);
    operatorBody.put("invitation_code", "1234");
    db.update("UPDATE delivery_station SET status='DISABLED' WHERE station_id=?", station);
    assertThat(register(operatorBody).getContentAsString())
        .contains("REGISTRATION_LOCATION_UNAVAILABLE");
  }

  @Test
  void registrationOptionsArePublicAndTheServerEnforcesDisabledRegistration() throws Exception {
    clearIdentity();
    var response =
        http.perform(
                get("/api/v1/auth/registration-options").header("Authorization", "Bearer stale"))
            .andReturn()
            .getResponse();
    assertThat(response.getStatus()).isEqualTo(200);
    assertThat(response.getContentAsString()).doesNotContain("invitation_code");
    var options = Json.read(response.getContentAsString(), RegistrationOptions.class);
    assertThat(options.registrationEnabled()).isTrue();
    assertThat(options.locations().stations()).anyMatch(s -> s.stationId().equals(station));
    var target = org.springframework.test.util.AopTestUtils.getUltimateTargetObject(identity);
    try {
      org.springframework.test.util.ReflectionTestUtils.setField(
          target, "registrationEnabled", false);
      assertThat(register(registrationBody("USER")).getStatus()).isEqualTo(403);
      assertThat(identity.registrationOptions().registrationEnabled()).isFalse();
    } finally {
      org.springframework.test.util.ReflectionTestUtils.setField(
          target, "registrationEnabled", true);
    }
  }

  @Test
  void concurrentRegistrationCannotDuplicateARegisteredPhone() throws Exception {
    clearIdentity();
    var body = registrationBody("USER");
    ExecutorService pool = Executors.newFixedThreadPool(2);
    try {
      var one = pool.submit(() -> register(body).getStatus());
      var two = pool.submit(() -> register(body).getStatus());
      assertThat(List.of(one.get(), two.get())).containsExactlyInAnyOrder(201, 409);
      assertThat(
              db.queryForObject(
                  "SELECT COUNT(*) FROM user_account WHERE phone=?", Long.class, body.get("phone")))
          .isEqualTo(1);
    } finally {
      pool.shutdownNow();
    }
  }

  @Test
  void administratorAccountsUseRealStorageAndPreserveAuthorization() {
    as(user, RoleCode.USER);
    assertThatThrownBy(() -> administration.overview()).isInstanceOf(BusinessException.class);
    as(operator, RoleCode.OPERATOR);
    assertThatThrownBy(() -> administration.accounts(1, 10, "created_at", "desc", null, null, null))
        .isInstanceOf(BusinessException.class);
    as(admin, RoleCode.ADMIN);
    var request =
        new AdminAccountCreateRequest(
            "Managed user", unusedPhone(), "USER", node, null, true, "test create");
    String creationKey = UUID.randomUUID().toString();
    var created = administration.createAccount(creationKey, request);
    assertThat(administration.createAccount(creationKey, request).userId())
        .isEqualTo(created.userId());
    assertThat(
            db.queryForObject(
                "SELECT preferred_node_id FROM user_account WHERE user_id=?",
                String.class,
                created.userId()))
        .isEqualTo(node);
    assertThat(
            administration
                .accounts(1, 10, "created_at", "desc", RoleCode.USER, true, request.phone())
                .items())
        .extracting(AdminAccountSummary::userId)
        .containsExactly(created.userId());
    var disabled =
        administration.setAccountStatus(
            created.userId(),
            UUID.randomUUID().toString(),
            new AdminStatusUpdateRequest(false, "test disable", created.version()));
    assertThat(disabled.isEnabled()).isFalse();
    assertThatThrownBy(
            () ->
                administration.setAccountStatus(
                    created.userId(),
                    UUID.randomUUID().toString(),
                    new AdminStatusUpdateRequest(true, "stale version", created.version())))
        .isInstanceOf(BusinessException.class);
    assertThat(administration.overview().userCount()).isPositive();
    assertThat(administration.roles().items()).hasSize(3);
    assertThat(administration.logs(1, 10, "occurred_at", "desc", created.userId()).total())
        .isGreaterThanOrEqualTo(2);
  }

  @Test
  void administratorMasterDataIsImmediatelyUsableAndBusyResourcesCannotBeDisabled() {
    var mission = assigned();
    as(admin, RoleCode.ADMIN);
    long stationVersion =
        db.queryForObject(
            "SELECT version FROM delivery_station WHERE station_id=?", Long.class, station);
    assertThatThrownBy(
            () ->
                administration.setStationStatus(
                    station,
                    UUID.randomUUID().toString(),
                    new AdminStatusUpdateRequest(false, "busy station", stationVersion)))
        .isInstanceOf(BusinessException.class);
    var busyDrone = administration.drones(1, 10, "created_at", "desc", null, drone).items().get(0);
    assertThatThrownBy(
            () ->
                administration.setDroneStatus(
                    drone,
                    UUID.randomUUID().toString(),
                    new AdminStatusUpdateRequest(false, "busy drone", busyDrone.version())))
        .isInstanceOf(BusinessException.class);
    var freshStation =
        administration.createStation(
            UUID.randomUUID().toString(),
            Json.read(
                """
        {"station_name":"Admin integration station","latitude_deg":23.75,"longitude_deg":114.73,"status":"ENABLED"}
        """,
                StationCreateRequest.class));
    var nodeRequest =
        Json.read(
            Json.write(
                Map.of(
                    "station_id",
                    freshStation.stationId(),
                    "node_name",
                    "Admin integration node",
                    "latitude_deg",
                    23.751,
                    "longitude_deg",
                    114.731,
                    "april_tag_id",
                    Math.abs(UUID.randomUUID().getMostSignificantBits() % 1000000000),
                    "status",
                    "ENABLED")),
            NodeCreateRequest.class);
    var freshNode = administration.createNode(UUID.randomUUID().toString(), nodeRequest);
    assertThat(devices.requireRoute(freshStation.stationId(), freshNode.nodeId()).stationId())
        .isEqualTo(freshStation.stationId());
    assertThatThrownBy(() -> devices.requireRoute(station, freshNode.nodeId()))
        .isInstanceOf(BusinessException.class);
    as(user, RoleCode.USER);
    var order =
        orders.create(
            UUID.randomUUID().toString(),
            new OrderCreateRequest(
                freshStation.stationId(),
                freshNode.nodeId(),
                "Admin route test",
                "13800000000",
                "Test",
                "SIMULATION",
                1L,
                new BigDecimal("0.1"),
                null));
    assertThat(order.nodeId()).isEqualTo(freshNode.nodeId());
    assertThat(missions.get(mission.missionId()).status()).isEqualTo(MissionStatus.ASSIGNED);
  }

  @Test
  void administratorSettingsPersistAndAffectRegistrationAndOrderValidation() {
    as(admin, RoleCode.ADMIN);
    String oldSecurity =
        db.queryForObject(
            "SELECT value_json FROM admin_setting WHERE section_key='security'", String.class);
    String oldDelivery =
        db.queryForObject(
            "SELECT value_json FROM admin_setting WHERE section_key='delivery'", String.class);
    try {
      var security = administration.setting("security");
      administration.updateSetting(
          "security",
          new AdminSettingUpdateRequest(
              Json.tree("{\"registration_allowed\":false}"),
              "test registration",
              security.version()));
      assertThat(identity.registrationOptions().registrationEnabled()).isFalse();
      var delivery = administration.setting("delivery");
      administration.updateSetting(
          "delivery",
          new AdminSettingUpdateRequest(
              Json.tree("{\"max_package_weight_kg\":0.05}"), "test weight", delivery.version()));
      assertThatThrownBy(
              () ->
                  administration.updateSetting(
                      "delivery",
                      new AdminSettingUpdateRequest(
                          Json.tree("{\"max_package_weight_kg\":2}"),
                          "stale setting",
                          delivery.version())))
          .isInstanceOf(BusinessException.class);
      as(user, RoleCode.USER);
      assertThatThrownBy(() -> orders.create(UUID.randomUUID().toString(), request()))
          .isInstanceOf(BusinessException.class);
    } finally {
      as(admin, RoleCode.ADMIN);
      administration.updateSetting(
          "security",
          new AdminSettingUpdateRequest(
              Json.tree(oldSecurity),
              "restore fixture",
              administration.setting("security").version()));
      administration.updateSetting(
          "delivery",
          new AdminSettingUpdateRequest(
              Json.tree(oldDelivery),
              "restore fixture",
              administration.setting("delivery").version()));
    }
  }

  Map<String, Object> registrationBody(String role) {
    Map<String, Object> body =
        new LinkedHashMap<>(
            Map.of(
                "phone",
                unusedPhone(),
                "sms_code",
                "1234",
                "password",
                "Register123",
                "display_name",
                "Registration test",
                "role",
                role,
                "agreed",
                true,
                "terms_version",
                "2026-09-09-v1",
                "privacy_version",
                "2026-09-09-v1"));
    if (role.equals("USER")) body.put("preferred_node_id", node);
    else {
      body.put("station_id", station);
      body.put("invitation_code", "1234");
    }
    return body;
  }

  org.springframework.mock.web.MockHttpServletResponse register(Map<String, Object> body)
      throws Exception {
    return http.perform(
            post("/api/v1/auth/register").contentType("application/json").content(Json.write(body)))
        .andReturn()
        .getResponse();
  }

  String login(String username) throws Exception {
    return login(username, password);
  }

  String login(String username, String secret) throws Exception {
    clearIdentity();
    var captcha = captchas.create(null);
    var stored =
        (Map<?, ?>)
            org.springframework.test.util.ReflectionTestUtils.getField(captchas, "challenges");
    String answer =
        org.springframework.test.util.ReflectionTestUtils.invokeMethod(
            stored.get(captcha.captchaId()), "answer");
    var response =
        http.perform(
                post("/api/v1/auth/login")
                    .contentType("application/json")
                    .content(
                        Json.write(
                            new LoginRequest(username, secret, null, captcha.captchaId(), answer))))
            .andReturn()
            .getResponse();
    assertThat(response.getStatus()).isEqualTo(200);
    return Json.read(response.getContentAsString(), LoginResponse.class).accessToken();
  }

  static class varScope implements AutoCloseable {
    final ExecutorService pool;

    varScope(int n) {
      pool = Executors.newFixedThreadPool(n);
    }

    @Override
    public void close() {
      pool.shutdownNow();
    }
  }
}
