package com.cloudwing.server.admin.service;

import com.cloudwing.server.generated.model.*;

public interface AdminService {
  AdminOverview overview();

  AdminAccountPage accounts(
      long page,
      long size,
      String sort,
      String direction,
      RoleCode role,
      Boolean enabled,
      String keyword);

  AdminAccountSummary createAccount(String key, AdminAccountCreateRequest request);

  AdminAccountSummary setAccountStatus(String userId, String key, AdminStatusUpdateRequest request);

  AdminOperatorApplicationPage applications(
      long page, long size, String sort, String direction, String status, String keyword);

  AdminOperatorApplicationSummary review(
      String applicationId, String key, AdminApplicationReviewRequest request);

  AdminRoleList roles();

  AdminDronePage drones(
      long page, long size, String sort, String direction, Boolean enabled, String keyword);

  AdminDroneSummary createDrone(String key, AdminDroneCreateRequest request);

  AdminDroneSummary setDroneStatus(String droneId, String key, AdminStatusUpdateRequest request);

  AdminAgentPage agents(
      long page, long size, String sort, String direction, Boolean enabled, String keyword);

  AdminAgentSummary createAgent(String key, AdminAgentCreateRequest request);

  AdminAgentSummary setAgentStatus(String agentId, String key, AdminStatusUpdateRequest request);

  AdminStationPage stations(long page, long size, String sort, String direction);

  AdminStationSummary createStation(String key, StationCreateRequest request);

  AdminStationSummary setStationStatus(
      String stationId, String key, AdminStatusUpdateRequest request);

  AdminNodePage nodes(long page, long size, String sort, String direction);

  AdminNodeSummary createNode(String key, NodeCreateRequest request);

  AdminNodeSummary setNodeStatus(String nodeId, String key, AdminStatusUpdateRequest request);

  MissionPage missions(long page, long size, String sort, String direction, MissionStatus status);

  AdminAuditLogPage logs(long page, long size, String sort, String direction, String keyword);

  AdminSetting setting(String section);

  AdminSetting updateSetting(String section, AdminSettingUpdateRequest request);

  AdminSystemStatus systemStatus();
}
