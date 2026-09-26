package com.cloudwing.server.order.converter;

import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.order.entity.OrderEntity;

public final class OrderConverter {
  private OrderConverter() {}

  public static OrderSummary summary(OrderEntity e) {
    return new OrderSummary(
        e.orderId,
        e.orderNo,
        e.userId,
        e.stationId,
        e.nodeId,
        OrderStatus.valueOf(e.status),
        e.activeMissionId,
        e.version,
        e.createdAt,
        e.updatedAt);
  }

  public static OrderEntity create(OrderCreateRequest b) {
    var e = new OrderEntity();
    e.stationId = b.stationId();
    e.nodeId = b.nodeId();
    e.recipientName = b.recipientName();
    e.recipientPhone = b.recipientPhone();
    e.packageName = b.packageName();
    e.packageType = b.packageType();
    e.packageQuantity = b.packageQuantity();
    e.packageWeightKg = b.packageWeightKg();
    e.remark = b.remark();
    return e;
  }
}
