package com.cloudwing.server.telemetry;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.cloudwing.server.common.Json;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.service.MissionService;
import com.cloudwing.server.telemetry.entity.TrackEntity;
import com.cloudwing.server.telemetry.mapper.*;
import com.cloudwing.server.telemetry.service.impl.TelemetryServiceImpl;
import java.time.Instant;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class TelemetryMissionBindingTest {
  @ParameterizedTest
  @NullSource
  @ValueSource(strings = {"previous-mission", "current-mission"})
  void recordsOnlyPositionsExplicitlyAssociatedWithTheReservedMission(String missionId) {
    var tracks = mock(TrackMapper.class);
    var latest = mock(LatestMapper.class);
    var devices = mock(DeviceService.class);
    when(devices.activeMission("agent-1", "drone-1")).thenReturn("current-mission");
    var service = new TelemetryServiceImpl(tracks, latest, mock(MissionService.class), devices);
    var captured = Instant.now();
    var payload =
        Json.read(
            """
        {"captured_at":"%s","latitude_deg":23.7545,"longitude_deg":114.7303,"is_simulated":true}
        """
                .formatted(captured),
            TelemetryPayload.class);
    var envelope =
        new MessageEnvelope(
            "1.0.0",
            "point-1",
            "TelemetryPayload",
            captured,
            "AGENT",
            null,
            "trace-1",
            "agent-1",
            "drone-1",
            missionId,
            Json.tree(Json.write(payload)));
    service.accept(envelope, payload);
    verify(latest).insert(any(com.cloudwing.server.telemetry.entity.LatestEntity.class));
    verify(tracks, times("current-mission".equals(missionId) ? 1 : 0))
        .insert(any(TrackEntity.class));
  }
}
