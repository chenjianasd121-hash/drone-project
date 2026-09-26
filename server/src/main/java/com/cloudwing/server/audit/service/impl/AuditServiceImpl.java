package com.cloudwing.server.audit.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.cloudwing.server.audit.entity.*;
import com.cloudwing.server.audit.mapper.*;
import com.cloudwing.server.audit.service.AuditService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.security.Actor;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.function.Supplier;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditServiceImpl implements AuditService {
  private final IdempotencyMapper idempotency;
  private final AuditMapper audit;

  public static String hash(String input) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256").digest(input.getBytes(StandardCharsets.UTF_8)));
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  @Override
  @Transactional
  public <T> T once(
      String path, String key, Object request, int status, Class<T> type, Supplier<T> action) {
    Checks.text(key, 128);
    if (key.length() < 8) throw new BusinessException(400, "INVALID_IDEMPOTENCY_KEY");
    String scope = hash(Actor.id() + "\nPOST\n" + path + "\n" + key);
    String requestHash = hash(Json.write(request));
    idempotency.claim(scope, requestHash, status);
    IdempotencyEntity row = idempotency.lock(scope);
    if (!row.requestHash.equals(requestHash))
      throw BusinessException.conflict("IDEMPOTENCY_CONFLICT");
    if (row.responseJson != null) return Json.read(row.responseJson, type);
    T response = action.get();
    row.responseJson = Json.write(response);
    idempotency.updateById(row);
    return response;
  }

  @Override
  public void lockDispatch() {
    idempotency.lockDispatch();
  }

  @Override
  public void record(String actor, String action, String target) {
    AuditEntity row = new AuditEntity();
    row.auditId = UUID.randomUUID().toString();
    row.actorId = actor;
    row.action = action;
    row.targetId = target;
    row.module =
        action.startsWith("ORDER_")
            ? "ORDER"
            : action.startsWith("MISSION_")
                ? "MISSION"
                : action.startsWith("AGENT_")
                        || action.startsWith("DRONE_")
                        || action.startsWith("STATION_")
                        || action.startsWith("NODE_")
                    ? "DEVICE"
                    : action.startsWith("ADMIN_")
                            || action.startsWith("ACCOUNT_")
                            || action.startsWith("OPERATOR_APPLICATION_")
                        ? "ADMIN"
                        : "IDENTITY";
    row.level = "INFO";
    row.result = "SUCCESS";
    row.occurredAt = Checks.now();
    audit.insert(row);
  }

  @Override
  public AdminAuditLogPage adminLogs(
      long page, long size, String sort, String direction, String keyword) {
    Actor.require(RoleCode.ADMIN);
    long offset = Checks.offset(page, size);
    if (!Set.of("occurred_at", "action", "actor_id").contains(sort)
        || !Set.of("asc", "desc").contains(direction))
      throw new BusinessException(400, "INVALID_SORT");
    var query = new QueryWrapper<AuditEntity>();
    if (keyword != null && !keyword.isBlank()) {
      Checks.text(keyword, 100);
      String value =
          "%" + keyword.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
      query.and(
          q ->
              q.apply("action LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("actor_id LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("target_id LIKE {0} ESCAPE '!'", value));
    }
    long total = audit.selectCount(query);
    query
        .orderBy(true, "asc".equals(direction), sort, "audit_id")
        .last("LIMIT " + size + " OFFSET " + offset);
    var items =
        audit.selectList(query).stream()
            .map(
                row ->
                    new AdminAuditLogSummary(
                        row.auditId,
                        row.actorId,
                        row.action,
                        row.targetId,
                        row.module,
                        row.level,
                        row.result,
                        row.sourceIp,
                        row.details,
                        row.occurredAt))
            .toList();
    return new AdminAuditLogPage(items, page, size, total, Checks.pages(total, size));
  }

  @Override
  public long adminCount() {
    Actor.require(RoleCode.ADMIN);
    return audit.selectCount(null);
  }
}
