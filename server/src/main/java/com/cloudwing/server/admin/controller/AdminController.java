package com.cloudwing.server.admin.controller;

import com.cloudwing.server.admin.service.AdminService;
import com.cloudwing.server.generated.api.AdminApi;
import com.cloudwing.server.generated.model.*;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class AdminController implements AdminApi {
  private final AdminService service;

  @Override
  public ResponseEntity<AdminOverview> getAdminOverview() {
    return ResponseEntity.ok(service.overview());
  }

  @Override
  public ResponseEntity<AdminAccountPage> listAdminAccounts(
      Long page,
      Long size,
      String sort,
      String direction,
      RoleCode role,
      Boolean enabled,
      String keyword) {
    return ResponseEntity.ok(service.accounts(page, size, sort, direction, role, enabled, keyword));
  }

  @Override
  public ResponseEntity<AdminAccountSummary> createAdminAccount(
      String key, AdminAccountCreateRequest request) {
    var created = service.createAccount(key, request);
    return ResponseEntity.created(URI.create("/api/v1/admin/accounts/" + created.userId()))
        .body(created);
  }

  @Override
  public ResponseEntity<AdminAccountSummary> setAdminAccountStatus(
      String userId, String key, AdminStatusUpdateRequest request) {
    return ResponseEntity.ok(service.setAccountStatus(userId, key, request));
  }

  @Override
  public ResponseEntity<AdminOperatorApplicationPage> listOperatorApplications(
      Long page, Long size, String sort, String direction, String status, String keyword) {
    return ResponseEntity.ok(service.applications(page, size, sort, direction, status, keyword));
  }

  @Override
  public ResponseEntity<AdminOperatorApplicationSummary> reviewOperatorApplication(
      String applicationId, String key, AdminApplicationReviewRequest request) {
    return ResponseEntity.ok(service.review(applicationId, key, request));
  }

  @Override
  public ResponseEntity<AdminRoleList> listAdminRoles() {
    return ResponseEntity.ok(service.roles());
  }

  @Override
  public ResponseEntity<AdminDronePage> listAdminDrones(
      Long page, Long size, String sort, String direction, Boolean enabled, String keyword) {
    return ResponseEntity.ok(service.drones(page, size, sort, direction, enabled, keyword));
  }

  @Override
  public ResponseEntity<AdminDroneSummary> createAdminDrone(
      String key, AdminDroneCreateRequest request) {
    var created = service.createDrone(key, request);
    return ResponseEntity.created(URI.create("/api/v1/admin/drones/" + created.droneId()))
        .body(created);
  }

  @Override
  public ResponseEntity<AdminDroneSummary> setAdminDroneStatus(
      String droneId, String key, AdminStatusUpdateRequest request) {
    return ResponseEntity.ok(service.setDroneStatus(droneId, key, request));
  }

  @Override
  public ResponseEntity<AdminAgentPage> listAdminAgents(
      Long page, Long size, String sort, String direction, Boolean enabled, String keyword) {
    return ResponseEntity.ok(service.agents(page, size, sort, direction, enabled, keyword));
  }

  @Override
  public ResponseEntity<AdminAgentSummary> createAdminAgent(
      String key, AdminAgentCreateRequest request) {
    var created = service.createAgent(key, request);
    return ResponseEntity.created(URI.create("/api/v1/admin/agents/" + created.agentId()))
        .body(created);
  }

  @Override
  public ResponseEntity<AdminAgentSummary> setAdminAgentStatus(
      String agentId, String key, AdminStatusUpdateRequest request) {
    return ResponseEntity.ok(service.setAgentStatus(agentId, key, request));
  }

  @Override
  public ResponseEntity<AdminStationPage> listStations(
      Long page, Long size, String sort, String direction) {
    return ResponseEntity.ok(service.stations(page, size, sort, direction));
  }

  @Override
  public ResponseEntity<AdminStationSummary> createStation(
      String key, StationCreateRequest request) {
    var created = service.createStation(key, request);
    return ResponseEntity.created(URI.create("/api/v1/admin/stations/" + created.stationId()))
        .body(created);
  }

  @Override
  public ResponseEntity<AdminStationSummary> setAdminStationStatus(
      String stationId, String key, AdminStatusUpdateRequest request) {
    return ResponseEntity.ok(service.setStationStatus(stationId, key, request));
  }

  @Override
  public ResponseEntity<AdminNodePage> listNodes(
      Long page, Long size, String sort, String direction) {
    return ResponseEntity.ok(service.nodes(page, size, sort, direction));
  }

  @Override
  public ResponseEntity<AdminNodeSummary> createNode(String key, NodeCreateRequest request) {
    var created = service.createNode(key, request);
    return ResponseEntity.created(URI.create("/api/v1/admin/nodes/" + created.nodeId()))
        .body(created);
  }

  @Override
  public ResponseEntity<AdminNodeSummary> setAdminNodeStatus(
      String nodeId, String key, AdminStatusUpdateRequest request) {
    return ResponseEntity.ok(service.setNodeStatus(nodeId, key, request));
  }

  @Override
  public ResponseEntity<MissionPage> listAdminMissions(
      Long page, Long size, String sort, String direction, MissionStatus status) {
    return ResponseEntity.ok(service.missions(page, size, sort, direction, status));
  }

  @Override
  public ResponseEntity<AdminAuditLogPage> listAdminAuditLogs(
      Long page, Long size, String sort, String direction, String keyword) {
    return ResponseEntity.ok(service.logs(page, size, sort, direction, keyword));
  }

  @Override
  public ResponseEntity<AdminSetting> getAdminSetting(String section) {
    return ResponseEntity.ok(service.setting(section));
  }

  @Override
  public ResponseEntity<AdminSetting> updateAdminSetting(
      String section, AdminSettingUpdateRequest request) {
    return ResponseEntity.ok(service.updateSetting(section, request));
  }

  @Override
  public ResponseEntity<AdminSystemStatus> getAdminSystemStatus() {
    return ResponseEntity.ok(service.systemStatus());
  }
}
