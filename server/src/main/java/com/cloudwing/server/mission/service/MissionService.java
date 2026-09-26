package com.cloudwing.server.mission.service;

import com.cloudwing.server.generated.model.*;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.List;

public interface MissionService {
  MissionSummary create(String key, MissionCreateRequest body);

  MissionPage list(long page, long size, String sort, String direction, MissionStatus status);

  MissionSummary get(String id);

  MissionDetail detail(String id);

  CommandSummary start(String id, String key, MissionActionRequest body);

  CommandSummary abort(String id, String key, MissionActionRequest body);

  CommandSummary command(String id);

  OrderSummary cancelOrder(String id, String key, OrderActionRequest body);

  List<MissionEvent> events(String id, long after, long limit);

  void acceptEvent(MessageEnvelope envelope, MissionEventPayload event);

  void acceptAck(MessageEnvelope envelope, CommandAck ack);

  void snapshots(MessageEnvelope envelope, JsonNode snapshots);

  MessageEnvelope claimForPublish();

  void published(String messageId);

  void publishUnknown(String messageId);

  void recover();
}
