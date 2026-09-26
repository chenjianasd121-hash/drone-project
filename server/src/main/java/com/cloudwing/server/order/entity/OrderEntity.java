package com.cloudwing.server.order.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.Instant;

@TableName("delivery_order")
public class OrderEntity {
  @TableId(type = IdType.INPUT)
  public String orderId;

  public String orderNo;
  public String userId;
  public String stationId;
  public String nodeId;
  public String recipientName;
  public String recipientPhone;
  public String packageName;
  public String packageType;
  public Long packageQuantity;
  public BigDecimal packageWeightKg;
  public String remark;
  public String status;
  public String activeMissionId;
  public Long version;
  public Instant createdAt;
  public Instant updatedAt;
}
