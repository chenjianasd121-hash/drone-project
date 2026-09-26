package com.cloudwing.server.admin.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.cloudwing.server.admin.converter.AdminConverter;
import com.cloudwing.server.admin.entity.OperatorApplicationEntity;
import com.cloudwing.server.admin.mapper.OperatorApplicationMapper;
import com.cloudwing.server.admin.service.AdminService;
import com.cloudwing.server.audit.service.AuditService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.identity.service.IdentityService;
import com.cloudwing.server.mission.service.MissionService;
import com.cloudwing.server.security.Actor;
import com.cloudwing.server.setting.service.SettingService;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {
  private final IdentityService identity;
  private final DeviceService devices;
  private final MissionService missions;
  private final AuditService audit;
  private final SettingService settings;
  private final OperatorApplicationMapper applications;

  @Override
  public AdminOverview overview() {
    Actor.require(RoleCode.ADMIN);
    return new AdminOverview(
        identity.adminAccountCount(RoleCode.USER, null),
        identity.adminAccountCount(RoleCode.USER, true),
        identity.adminAccountCount(RoleCode.OPERATOR, null),
        applications.selectCount(
            new QueryWrapper<OperatorApplicationEntity>().eq("status", "PENDING")),
        devices.adminStationCount(),
        devices.adminNodeCount(),
        devices.adminDroneCount(),
        devices.adminAgentCount(),
        missions.list(1, 1, "created_at", "desc", null).total(),
        audit.adminCount());
  }

  @Override
  public AdminAccountPage accounts(
      long page,
      long size,
      String sort,
      String direction,
      RoleCode role,
      Boolean enabled,
      String keyword) {
    return identity.adminAccounts(page, size, sort, direction, role, enabled, keyword);
  }

  @Override
  public AdminAccountSummary createAccount(String key, AdminAccountCreateRequest request) {
    return identity.createAdminAccount(key, request);
  }

  @Override
  public AdminAccountSummary setAccountStatus(
      String userId, String key, AdminStatusUpdateRequest request) {
    return identity.setAdminAccountStatus(userId, key, request);
  }

  @Override
  public AdminOperatorApplicationPage applications(
      long page, long size, String sort, String direction, String status, String keyword) {
    Actor.require(RoleCode.ADMIN);
    long offset = Checks.offset(page, size);
    if (!Set.of("created_at", "applicant_name", "status").contains(sort)
        || !Set.of("asc", "desc").contains(direction))
      throw new BusinessException(400, "INVALID_SORT");
    var query = new QueryWrapper<OperatorApplicationEntity>();
    if (status != null) query.eq("status", status);
    if (keyword != null && !keyword.isBlank()) {
      Checks.text(keyword, 100);
      String value =
          "%" + keyword.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
      query.and(
          q ->
              q.apply("application_id LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("applicant_name LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("phone LIKE {0} ESCAPE '!'", value));
    }
    long total = applications.selectCount(query);
    query
        .orderBy(true, "asc".equals(direction), sort, "application_id")
        .last("LIMIT " + size + " OFFSET " + offset);
    return new AdminOperatorApplicationPage(
        applications.selectList(query).stream().map(AdminConverter::application).toList(),
        page,
        size,
        total,
        Checks.pages(total, size));
  }

  @Override
  @Transactional
  public AdminOperatorApplicationSummary review(
      String applicationId, String key, AdminApplicationReviewRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/operator-applications/" + applicationId + "/review",
        key,
        request,
        200,
        AdminOperatorApplicationSummary.class,
        () -> {
          Checks.text(request.reason(), 500);
          var row = applications.lock(applicationId);
          if (row == null) throw BusinessException.missing();
          Checks.version(row.version, request.expectedVersion());
          if (!"PENDING".equals(row.status))
            throw BusinessException.conflict("APPLICATION_ALREADY_REVIEWED");
          var now = Checks.now();
          String status = request.accepted() ? "APPROVED" : "REJECTED";
          String approvedUserId = row.userId;
          if (request.accepted() && approvedUserId == null) {
            String accountKey =
                UUID.nameUUIDFromBytes(
                        (applicationId + "\n" + key)
                            .getBytes(java.nio.charset.StandardCharsets.UTF_8))
                    .toString();
            approvedUserId =
                identity
                    .createAdminAccount(
                        accountKey,
                        new AdminAccountCreateRequest(
                            row.applicantName,
                            row.phone,
                            "OPERATOR",
                            null,
                            row.stationId,
                            true,
                            request.reason()))
                    .userId();
          } else if (request.accepted()) {
            identity.approveOperator(approvedUserId, row.stationId);
          }
          if (applications.review(
                  applicationId,
                  status,
                  Actor.id(),
                  request.reason().trim(),
                  approvedUserId,
                  now,
                  row.version)
              != 1) throw BusinessException.conflict("VERSION_CONFLICT");
          audit.record(
              Actor.id(),
              request.accepted()
                  ? "OPERATOR_APPLICATION_APPROVED"
                  : "OPERATOR_APPLICATION_REJECTED",
              applicationId);
          return AdminConverter.application(applications.selectById(applicationId));
        });
  }

  @Override
  public AdminRoleList roles() {
    Actor.require(RoleCode.ADMIN);
    return new AdminRoleList(
        List.of(
            new AdminRoleSummary(
                RoleCode.USER,
                "普通用户",
                "仅访问本人订单和关联任务",
                List.of("ORDER_CREATE", "ORDER_READ_OWN", "ORDER_CANCEL_OWN")),
            new AdminRoleSummary(
                RoleCode.OPERATOR,
                "调度运营",
                "处理订单并调度已授权配送资源",
                List.of("ORDER_DISPATCH", "MISSION_OPERATE", "DEVICE_READ")),
            new AdminRoleSummary(
                RoleCode.ADMIN,
                "系统管理员",
                "维护账号、主数据、设置和审计；不自动拥有飞行操作权限",
                List.of("ADMIN_ACCOUNT", "ADMIN_MASTER_DATA", "ADMIN_SETTING", "ADMIN_AUDIT"))));
  }

  @Override
  public AdminDronePage drones(
      long page, long size, String sort, String direction, Boolean enabled, String keyword) {
    return devices.adminDrones(page, size, sort, direction, enabled, keyword);
  }

  @Override
  public AdminDroneSummary createDrone(String key, AdminDroneCreateRequest request) {
    return devices.createDrone(key, request);
  }

  @Override
  public AdminDroneSummary setDroneStatus(
      String droneId, String key, AdminStatusUpdateRequest request) {
    return devices.setDroneStatus(droneId, key, request);
  }

  @Override
  public AdminAgentPage agents(
      long page, long size, String sort, String direction, Boolean enabled, String keyword) {
    return devices.adminAgents(page, size, sort, direction, enabled, keyword);
  }

  @Override
  public AdminAgentSummary createAgent(String key, AdminAgentCreateRequest request) {
    return devices.createAgent(key, request);
  }

  @Override
  public AdminAgentSummary setAgentStatus(
      String agentId, String key, AdminStatusUpdateRequest request) {
    return devices.setAgentStatus(agentId, key, request);
  }

  @Override
  public AdminStationPage stations(long page, long size, String sort, String direction) {
    return devices.adminStations(page, size, sort, direction);
  }

  @Override
  public AdminStationSummary createStation(String key, StationCreateRequest request) {
    return devices.createStation(key, request);
  }

  @Override
  public AdminStationSummary setStationStatus(
      String stationId, String key, AdminStatusUpdateRequest request) {
    return devices.setStationStatus(stationId, key, request);
  }

  @Override
  public AdminNodePage nodes(long page, long size, String sort, String direction) {
    return devices.adminNodes(page, size, sort, direction);
  }

  @Override
  public AdminNodeSummary createNode(String key, NodeCreateRequest request) {
    return devices.createNode(key, request);
  }

  @Override
  public AdminNodeSummary setNodeStatus(
      String nodeId, String key, AdminStatusUpdateRequest request) {
    return devices.setNodeStatus(nodeId, key, request);
  }

  @Override
  public MissionPage missions(
      long page, long size, String sort, String direction, MissionStatus status) {
    Actor.require(RoleCode.ADMIN);
    return missions.list(page, size, sort, direction, status);
  }

  @Override
  public AdminAuditLogPage logs(
      long page, long size, String sort, String direction, String keyword) {
    return audit.adminLogs(page, size, sort, direction, keyword);
  }

  @Override
  public AdminSetting setting(String section) {
    return settings.get(section);
  }

  @Override
  public AdminSetting updateSetting(String section, AdminSettingUpdateRequest request) {
    return settings.update(section, request);
  }

  @Override
  public AdminSystemStatus systemStatus() {
    Actor.require(RoleCode.ADMIN);
    var now = Checks.now();
    applications.ping();
    return new AdminSystemStatus(
        List.of(
            new AdminSystemStatusItem("WEB", "Spring Boot 管理接口", "UP", now),
            new AdminSystemStatusItem("DATABASE", "MySQL 业务数据库", "UP", now),
            new AdminSystemStatusItem(
                "DEVICE_RUNTIME", "MQTT、Agent、飞控和媒体实机检查不在第一阶段范围", "DEFERRED", now)));
  }
}
