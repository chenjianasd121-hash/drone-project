package com.cloudwing.server.device.service;

import com.cloudwing.server.generated.model.*;

public interface DeviceService {
  RegistrationLocations registrationLocations();

  void validateRegistrationLocations(String nodeId, String stationId);

  StationPage stations(long page, long size, String sort, String direction);

  NodePage nodes(long page, long size, String sort, String direction);

  DronePage drones(long page, long size, String sort, String direction, DroneStatus status);

  AgentPage agents(long page, long size, String sort, String direction, AgentStatus status);

  DeliveryNode requireRoute(String stationId, String nodeId);

  DeliveryStation requireStation(String stationId);

  AgentSummary binding(String agentId, String droneId);

  AgentSummary reserve(String agentId, String droneId, String missionId);

  void requireStartable(String agentId, String droneId, String missionId);

  void release(String agentId, String missionId);

  void reconcile(String agentId);

  void heartbeat(MessageEnvelope message, AgentHeartbeat heartbeat);

  void health(MessageEnvelope message, HealthPayload health);

  String activeMission(String agentId, String droneId);

  AdminStationPage adminStations(long page, long size, String sort, String direction);

  AdminStationSummary createStation(String key, StationCreateRequest request);

  AdminStationSummary setStationStatus(
      String stationId, String key, AdminStatusUpdateRequest request);

  AdminNodePage adminNodes(long page, long size, String sort, String direction);

  AdminNodeSummary createNode(String key, NodeCreateRequest request);

  AdminNodeSummary setNodeStatus(String nodeId, String key, AdminStatusUpdateRequest request);

  AdminDronePage adminDrones(
      long page, long size, String sort, String direction, Boolean enabled, String keyword);

  AdminDroneSummary createDrone(String key, AdminDroneCreateRequest request);

  AdminDroneSummary setDroneStatus(String droneId, String key, AdminStatusUpdateRequest request);

  AdminAgentPage adminAgents(
      long page, long size, String sort, String direction, Boolean enabled, String keyword);

  AdminAgentSummary createAgent(String key, AdminAgentCreateRequest request);

  AdminAgentSummary setAgentStatus(String agentId, String key, AdminStatusUpdateRequest request);

  long adminStationCount();

  long adminNodeCount();

  long adminDroneCount();

  long adminAgentCount();
}
