package com.cloudwing.server.mission;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.cloudwing.server.audit.service.AuditService;
import com.cloudwing.server.common.Json;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.entity.*;
import com.cloudwing.server.mission.mapper.*;
import com.cloudwing.server.mission.service.impl.MissionServiceImpl;
import com.cloudwing.server.order.service.OrderService;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Supplier;
import org.junit.jupiter.api.*;
import org.mockito.ArgumentCaptor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

class SimulationOriginTest {
  final MissionMapper missions = mock(MissionMapper.class);
  final OutboxMapper outbox = mock(OutboxMapper.class);
  final OrderService orders = mock(OrderService.class);
  final DeviceService devices = mock(DeviceService.class);
  final AuditService audit = mock(AuditService.class);
  final AtomicReference<MissionEntity> saved = new AtomicReference<>();
  final MissionServiceImpl service =
      new MissionServiceImpl(
          missions,
          mock(CommandMapper.class),
          outbox,
          mock(EventMapper.class),
          mock(DeliveryMapper.class),
          orders,
          devices,
          audit);

  @BeforeEach
  void setup() {
    SecurityContextHolder.getContext()
        .setAuthentication(
            new UsernamePasswordAuthenticationToken(
                new CurrentUser("operator", "Operator", List.of(RoleCode.OPERATOR)),
                null,
                List.of()));
    ReflectionTestUtils.setField(service, "commandSeconds", 120L);
    doAnswer(invocation -> ((Supplier<?>) invocation.getArgument(5)).get())
        .when(audit)
        .once(anyString(), anyString(), any(), anyInt(), any(), any());
    var order = mock(OrderSummary.class);
    when(order.orderId()).thenReturn("order-1");
    when(order.userId()).thenReturn("user-1");
    when(order.stationId()).thenReturn("station-1");
    when(order.nodeId()).thenReturn("node-1");
    when(order.version()).thenReturn(1L);
    when(order.status()).thenReturn(OrderStatus.CONFIRMED);
    when(orders.get("order-1")).thenReturn(order);
    when(orders.assign(eq("order-1"), eq(1L), anyString())).thenReturn(order);
    when(devices.requireRoute("station-1", "node-1"))
        .thenReturn(
            Json.read(
                """
        {"node_id":"node-1","node_name":"Node","latitude_deg":23.757,
         "longitude_deg":114.731,"april_tag_id":8,"status":"ENABLED"}
        """,
                DeliveryNode.class));
    when(devices.requireStation("station-1")).thenReturn(station(23.7545));
    var binding = mock(AgentSummary.class);
    when(binding.configVersion()).thenReturn("v1");
    when(devices.reserve(eq("agent-1"), eq("drone-1"), anyString())).thenReturn(binding);
    when(missions.insert(any(MissionEntity.class)))
        .thenAnswer(
            invocation -> {
              saved.set(invocation.getArgument(0));
              return 1;
            });
    when(missions.selectById(anyString())).thenAnswer(invocation -> saved.get());
    when(missions.updateVersion(any(MissionEntity.class), anyLong())).thenReturn(1);
  }

  @AfterEach
  void cleanup() {
    SecurityContextHolder.clearContext();
  }

  DeliveryStation station(double latitude) {
    return Json.read(
        """
        {"station_id":"station-1","station_name":"Station","latitude_deg":%s,
         "longitude_deg":114.7303,"status":"ENABLED"}
        """
            .formatted(latitude),
        DeliveryStation.class);
  }

  MissionSummary assign() {
    return service.create("assign", new MissionCreateRequest("order-1", "drone-1", "agent-1", 1L));
  }

  MessageEnvelope start(MissionSummary mission) {
    service.start(
        mission.missionId(), "start", new MissionActionRequest("test", mission.version()));
    var capture = ArgumentCaptor.forClass(OutboxEntity.class);
    verify(outbox).insert(capture.capture());
    return Json.read(capture.getValue().envelopeJson, MessageEnvelope.class);
  }

  @Test
  void freezesTheOriginAtAssignmentAndSendsItWithTheStartCommand() {
    var mission = assign();
    when(devices.requireStation("station-1")).thenReturn(station(24.0));
    var envelope = start(mission);
    assertThat(envelope.payload().path("simulation_origin").path("station_id").asText())
        .isEqualTo("station-1");
    assertThat(envelope.payload().path("simulation_origin").path("latitude_deg").asDouble())
        .isEqualTo(23.7545);
    assertThat(envelope.payload().path("mission").path("target_latitude_deg").asDouble())
        .isEqualTo(23.757);
    verify(devices, times(1)).requireStation("station-1");
    assertThat(Json.tree(saved.get().frozenSnapshot).path("simulation_origin"))
        .isEqualTo(envelope.payload().path("simulation_origin"));
  }

  @Test
  void addsAnOriginToAnUnstartedLegacyTaskWithoutChangingItsFrozenTarget() {
    var mission = assign();
    saved.get().frozenSnapshot = Json.write(mission);
    when(devices.requireStation("station-1")).thenReturn(station(24.0));
    var envelope = start(mission);
    assertThat(envelope.payload().path("simulation_origin").path("latitude_deg").asDouble())
        .isEqualTo(24.0);
    assertThat(envelope.payload().path("mission").path("target_latitude_deg").asDouble())
        .isEqualTo(23.757);
    assertThat(Json.tree(saved.get().frozenSnapshot).path("simulation_origin"))
        .isEqualTo(envelope.payload().path("simulation_origin"));
  }
}
