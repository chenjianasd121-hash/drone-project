package com.cloudwing.server.telemetry.service;

import com.cloudwing.server.generated.model.*;
import java.time.Instant;
import java.util.List;

public interface TelemetryService {
  void accept(MessageEnvelope envelope, TelemetryPayload payload);

  List<TrackPoint> track(String missionId, Instant from, Instant to, long limit);
}
