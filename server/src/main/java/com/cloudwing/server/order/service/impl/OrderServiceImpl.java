package com.cloudwing.server.order.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.cloudwing.server.audit.service.AuditService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.device.service.DeviceService;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.order.converter.OrderConverter;
import com.cloudwing.server.order.entity.OrderEntity;
import com.cloudwing.server.order.mapper.OrderMapper;
import com.cloudwing.server.order.service.OrderService;
import com.cloudwing.server.security.Actor;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {
  private static final DateTimeFormatter ORDER_NUMBER_TIME =
      DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss").withZone(ZoneId.of("Asia/Shanghai"));

  private final OrderMapper orders;
  private final AuditService audit;
  private final DeviceService devices;
  private final com.cloudwing.server.setting.service.SettingService settings;

  @Value("${cloudwing.max-weight-kg}")
  private BigDecimal maxWeight;

  @Override
  @Transactional
  public OrderSummary create(String key, OrderCreateRequest body) {
    Actor.require(RoleCode.USER);
    return audit.once(
        "/api/v1/orders",
        key,
        body,
        201,
        OrderSummary.class,
        () -> {
          devices.requireRoute(body.stationId(), body.nodeId());
          Checks.text(body.recipientName(), 100);
          Checks.text(body.recipientPhone(), 32);
          Checks.text(body.packageName(), 200);
          Checks.text(body.packageType(), 64);
          if (body.packageQuantity() == null
              || body.packageQuantity() < 1
              || body.packageQuantity() > 10000
              || body.packageWeightKg() == null
              || body.packageWeightKg().signum() <= 0
              || body.packageWeightKg().compareTo(settings.maxWeight(maxWeight)) > 0
              || body.packageWeightKg().scale() > 3
              || body.remark() != null && body.remark().length() > 500)
            throw new BusinessException(400, "INVALID_PACKAGE");
          var e = OrderConverter.create(body);
          e.orderId = UUID.randomUUID().toString();
          e.createdAt = Checks.now();
          e.orderNo = orderNumber(e.orderId, e.createdAt);
          e.userId = Actor.id();
          e.status = OrderStatus.CREATED.name();
          e.version = 0L;
          e.updatedAt = e.createdAt;
          orders.insert(e);
          audit.record(Actor.id(), "ORDER_CREATED", e.orderId);
          return OrderConverter.summary(e);
        });
  }

  private static String orderNumber(String orderId, Instant createdAt) {
    return "CW-"
        + ORDER_NUMBER_TIME.format(createdAt)
        + "-"
        + orderId.substring(0, 8).toUpperCase(Locale.ROOT);
  }

  @Override
  public OrderPage list(long p, long s, String sort, String dir, OrderStatus status) {
    return search(p, s, sort, dir, status, null, null, null);
  }

  @Override
  public OrderPage search(
      long p,
      long s,
      String sort,
      String dir,
      OrderStatus status,
      String keyword,
      java.time.Instant from,
      java.time.Instant to) {
    Actor.current();
    long offset = Checks.offset(p, s);
    if (!Set.of("created_at", "updated_at", "status").contains(sort)
        || !Set.of("asc", "desc").contains(dir)) throw new BusinessException(400, "INVALID_SORT");
    var q = new QueryWrapper<OrderEntity>();
    if (Actor.userOnly()) q.eq("user_id", Actor.id());
    if (status != null) q.eq("status", status.name());
    if (from != null && to != null && !from.isBefore(to))
      throw new BusinessException(400, "INVALID_DATE_RANGE");
    if (from != null) q.ge("created_at", from);
    if (to != null) q.lt("created_at", to);
    if (keyword != null && !keyword.isBlank()) {
      Checks.text(keyword, 100);
      String term = keyword.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_");
      q.and(
          w ->
              w.apply("order_no LIKE {0} ESCAPE '!'", "%" + term + "%")
                  .or()
                  .apply("station_id LIKE {0} ESCAPE '!'", "%" + term + "%")
                  .or()
                  .apply("node_id LIKE {0} ESCAPE '!'", "%" + term + "%"));
    }
    long total = orders.selectCount(q);
    q.select(
            "order_id",
            "order_no",
            "user_id",
            "station_id",
            "node_id",
            "status",
            "active_mission_id",
            "version",
            "created_at",
            "updated_at")
        .orderBy(true, "asc".equals(dir), sort, "order_id")
        .last("LIMIT " + s + " OFFSET " + offset);
    return new OrderPage(
        orders.selectList(q).stream().map(OrderConverter::summary).toList(),
        p,
        s,
        total,
        Checks.pages(total, s));
  }

  @Override
  public OrderSummary get(String id) {
    var e = orders.selectById(id);
    if (e == null) throw BusinessException.missing();
    Actor.owner(e.userId);
    return OrderConverter.summary(e);
  }

  private OrderEntity lock(String id) {
    var e = orders.lock(id);
    if (e == null) throw BusinessException.missing();
    return e;
  }

  @Override
  public OrderDetail detail(String id) {
    var e = orders.selectById(id);
    if (e == null) throw BusinessException.missing();
    Actor.owner(e.userId);
    return new OrderDetail(
        e.orderId,
        e.orderNo,
        e.userId,
        e.stationId,
        e.nodeId,
        OrderStatus.valueOf(e.status),
        e.activeMissionId,
        e.version,
        e.createdAt,
        e.updatedAt,
        e.recipientName,
        e.recipientPhone,
        e.packageName,
        e.packageType,
        e.packageQuantity,
        e.packageWeightKg,
        e.remark);
  }

  private void move(OrderEntity e, OrderStatus to) {
    Checks.transition("OrderStatus", e.status, to.name());
    long version = e.version;
    e.status = to.name();
    e.version++;
    e.updatedAt = Checks.now();
    if (orders.updateVersion(e, version) != 1) throw BusinessException.conflict("VERSION_CONFLICT");
  }

  @Override
  @Transactional
  public OrderSummary confirm(String id, String key, OrderActionRequest b) {
    Actor.require(RoleCode.OPERATOR);
    return audit.once(
        "/api/v1/orders/" + id + "/confirm",
        key,
        b,
        200,
        OrderSummary.class,
        () -> {
          audit.lockDispatch();
          Checks.text(b.reason(), 500);
          var e = lock(id);
          Checks.version(e.version, b.expectedVersion());
          move(e, OrderStatus.CONFIRMED);
          audit.record(Actor.id(), "ORDER_CONFIRMED", id);
          return OrderConverter.summary(e);
        });
  }

  @Override
  @Transactional
  public OrderSummary assign(String id, long expected, String missionId) {
    Actor.require(RoleCode.OPERATOR);
    var e = lock(id);
    Checks.version(e.version, expected);
    if (e.activeMissionId != null) throw BusinessException.conflict("ACTIVE_ORDER_MISSION_EXISTS");
    e.activeMissionId = missionId;
    move(e, OrderStatus.DISPATCHING);
    return OrderConverter.summary(e);
  }

  @Override
  @Transactional
  public OrderSummary cancelReserved(String id, OrderActionRequest b) {
    Actor.require(RoleCode.USER, RoleCode.OPERATOR);
    var e = lock(id);
    Actor.owner(e.userId);
    Checks.version(e.version, b.expectedVersion());
    Checks.text(b.reason(), 500);
    e.activeMissionId = null;
    move(e, OrderStatus.CANCELLED);
    audit.record(Actor.id(), "ORDER_CANCELLED", id);
    return OrderConverter.summary(e);
  }

  @Override
  @Transactional
  public void executionFact(String id, String missionId, MissionStatus state) {
    var e = lock(id);
    if (!Objects.equals(e.activeMissionId, missionId))
      throw BusinessException.conflict("ORDER_MISSION_MISMATCH");
    OrderStatus target =
        switch (state) {
          case TAKEOFF -> OrderStatus.DELIVERING;
          case DELIVERED -> OrderStatus.DELIVERED;
          case COMPLETED -> OrderStatus.COMPLETED;
          case FAILED, ABORTED -> "DELIVERED".equals(e.status) ? null : OrderStatus.FAILED;
          default -> null;
        };
    if (target != null && !target.name().equals(e.status)) move(e, target);
  }
}
