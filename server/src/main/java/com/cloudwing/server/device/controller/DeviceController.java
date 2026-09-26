package com.cloudwing.server.device.controller;

import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.api.*;
import com.cloudwing.server.generated.model.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class DeviceController implements StationsApi, NodesApi, DronesApi, AgentsApi {
  private final DeviceService service;

  @Override
  public ResponseEntity<StationPage> listAvailableStations(
      Long p, Long s, String sort, String dir) {
    return ResponseEntity.ok(service.stations(p, s, sort, dir));
  }

  @Override
  public ResponseEntity<NodePage> listAvailableNodes(Long p, Long s, String sort, String dir) {
    return ResponseEntity.ok(service.nodes(p, s, sort, dir));
  }

  @Override
  public ResponseEntity<DronePage> listDrones(
      Long p, Long s, String sort, String dir, DroneStatus status) {
    return ResponseEntity.ok(service.drones(p, s, sort, dir, status));
  }

  @Override
  public ResponseEntity<AgentPage> listAgents(
      Long p, Long s, String sort, String dir, AgentStatus status) {
    return ResponseEntity.ok(service.agents(p, s, sort, dir, status));
  }
}
