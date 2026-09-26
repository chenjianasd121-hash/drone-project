package com.cloudwing.server.mission.converter;

import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.entity.*;

public final class MissionConverter {
  private MissionConverter() {}

  public static MissionSummary summary(MissionEntity e) {
    return new MissionSummary(
        e.missionId,
        e.orderId,
        e.droneId,
        e.agentId,
        MissionStatus.valueOf(e.status),
        e.targetLatitudeDeg,
        e.targetLongitudeDeg,
        e.targetAprilTagId,
        e.configVersion,
        e.lastEventSequence,
        e.version,
        e.createdAt,
        e.updatedAt);
  }

  public static CommandSummary command(CommandEntity e) {
    return new CommandSummary(
        e.commandId,
        e.missionId,
        e.commandType,
        CommandStatus.valueOf(e.status),
        e.issuedAt,
        e.expiresAt,
        e.errorCode,
        e.message,
        e.updatedAt);
  }

  public static MissionEvent event(EventEntity e) {
    return new MissionEvent(
        e.eventId,
        e.missionId,
        e.sequence,
        e.eventType,
        e.fromState,
        e.toState,
        e.reason,
        e.occurredAt,
        e.source,
        e.isSimulated);
  }
}
