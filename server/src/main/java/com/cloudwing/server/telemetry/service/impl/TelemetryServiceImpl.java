package com.cloudwing.server.telemetry.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.service.MissionService;
import com.cloudwing.server.telemetry.converter.TelemetryConverter;
import com.cloudwing.server.telemetry.entity.*;
import com.cloudwing.server.telemetry.mapper.*;
import com.cloudwing.server.telemetry.service.TelemetryService;
import java.time.Instant;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TelemetryServiceImpl implements TelemetryService {
  private final TrackMapper tracks;
  private final LatestMapper latest;
  private final MissionService missions;
  private final DeviceService devices;

  @Override
  @Transactional
  public void accept(MessageEnvelope e, TelemetryPayload p) {
    devices.binding(e.agentId(), e.droneId());
    if (!Boolean.TRUE.equals(p.isSimulated())
        || p.capturedAt().isAfter(Checks.now().plusSeconds(5)))
      throw new BusinessException(400, "INVALID_TELEMETRY");
    var previous = latest.selectById(e.droneId());
    if (previous != null && !p.capturedAt().isAfter(previous.capturedAt)) return;
    var row = new LatestEntity();
    row.droneId = e.droneId();
    row.payloadJson = Json.write(p);
    row.capturedAt = p.capturedAt();
    row.receivedAt = Checks.now();
    if (previous == null) latest.insert(row);
    else latest.updateById(row);
    String missionId = devices.activeMission(e.agentId(), e.droneId());
    if (missionId == null
        || !missionId.equals(e.missionId())
        || p.latitudeDeg() == null
        || p.longitudeDeg() == null
        || p.capturedAt().isBefore(Checks.now().minusSeconds(15))) return;
    var old =
        tracks.selectOne(
            new QueryWrapper<TrackEntity>()
                .eq("mission_id", missionId)
                .orderByDesc("captured_at")
                .last("LIMIT 1"));
    if (old != null && p.capturedAt().isBefore(old.capturedAt.plusSeconds(1))) return;
    var t = new TrackEntity();
    t.trackPointId = e.messageId();
    t.missionId = missionId;
    t.droneId = e.droneId();
    t.latitudeDeg = p.latitudeDeg();
    t.longitudeDeg = p.longitudeDeg();
    t.relativeAltitudeM = p.relativeAltitudeM();
    t.headingDeg = p.headingDeg();
    t.capturedAt = p.capturedAt();
    t.isSimulated = p.isSimulated();
    tracks.insert(t);
  }

  @Override
  public List<TrackPoint> track(String id, Instant from, Instant to, long limit) {
    missions.get(id);
    Instant end = to == null ? Checks.now() : to;
    Instant start = from == null ? end.minusSeconds(900) : from;
    if (limit < 1
        || limit > 1000
        || start.isAfter(end)
        || java.time.Duration.between(start, end).compareTo(java.time.Duration.ofHours(24)) > 0)
      throw new BusinessException(400, "INVALID_TRACK_WINDOW");
    return tracks
        .selectList(
            new QueryWrapper<TrackEntity>()
                .eq("mission_id", id)
                .ge("captured_at", start)
                .le("captured_at", end)
                .orderByAsc("captured_at", "track_point_id")
                .last("LIMIT " + limit))
        .stream()
        .map(TelemetryConverter::point)
        .toList();
  }
}
