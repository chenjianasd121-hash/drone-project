package com.cloudwing.server.telemetry.converter;

import com.cloudwing.server.generated.model.TrackPoint;
import com.cloudwing.server.telemetry.entity.TrackEntity;

public final class TelemetryConverter {
  private TelemetryConverter() {}

  public static TrackPoint point(TrackEntity e) {
    return new TrackPoint(
        e.trackPointId,
        e.missionId,
        e.droneId,
        e.latitudeDeg,
        e.longitudeDeg,
        e.relativeAltitudeM,
        e.headingDeg,
        e.capturedAt,
        e.isSimulated);
  }
}
