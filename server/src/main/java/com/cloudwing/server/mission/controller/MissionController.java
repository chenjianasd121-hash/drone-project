package com.cloudwing.server.mission.controller;

import com.cloudwing.server.generated.api.*;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.mission.service.MissionService;
import java.net.URI;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class MissionController implements MissionsApi, CommandsApi, OrderCancellationApi {
  private final MissionService service;

  @Override
  public ResponseEntity<MissionSummary> createMission(String key, MissionCreateRequest b) {
    var m = service.create(key, b);
    return ResponseEntity.created(URI.create("/api/v1/missions/" + m.missionId())).body(m);
  }

  @Override
  public ResponseEntity<MissionPage> listMissions(
      Long p, Long s, String sort, String dir, MissionStatus status) {
    return ResponseEntity.ok(service.list(p, s, sort, dir, status));
  }

  @Override
  public ResponseEntity<MissionDetail> getMission(String id) {
    return ResponseEntity.ok(service.detail(id));
  }

  private ResponseEntity<CommandSummary> accepted(CommandSummary c) {
    return ResponseEntity.accepted()
        .location(URI.create("/api/v1/commands/" + c.commandId()))
        .body(c);
  }

  @Override
  public ResponseEntity<CommandSummary> startMission(
      String id, String key, MissionActionRequest b) {
    return accepted(service.start(id, key, b));
  }

  @Override
  public ResponseEntity<CommandSummary> abortMission(
      String id, String key, MissionActionRequest b) {
    return accepted(service.abort(id, key, b));
  }

  @Override
  public ResponseEntity<CommandSummary> getCommand(String id) {
    return ResponseEntity.ok(service.command(id));
  }

  @Override
  public ResponseEntity<List<MissionEvent>> listMissionEvents(String id, Long after, Long limit) {
    return ResponseEntity.ok(service.events(id, after == null ? 0 : after, limit));
  }

  @Override
  public ResponseEntity<OrderSummary> cancelOrder(String id, String key, OrderActionRequest b) {
    return ResponseEntity.ok(service.cancelOrder(id, key, b));
  }
}
