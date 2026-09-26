package com.cloudwing.server.telemetry.controller;

import com.cloudwing.server.generated.api.MissionTrackApi;
import com.cloudwing.server.generated.model.TrackPoint;
import com.cloudwing.server.telemetry.service.TelemetryService;
import java.time.Instant;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class TelemetryController implements MissionTrackApi {
  private final TelemetryService service;

  @Override
  public ResponseEntity<List<TrackPoint>> getMissionTrack(
      String id, Instant from, Instant to, Long limit) {
    return ResponseEntity.ok(service.track(id, from, to, limit));
  }
}
