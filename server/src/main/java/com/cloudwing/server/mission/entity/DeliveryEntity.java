package com.cloudwing.server.mission.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("delivery_event")
public class DeliveryEntity {
  @TableId(type = IdType.INPUT)
  public String deliveryEventId;

  public String missionId;
  public String commandId;
  public String eventId;
  public String idempotencyKey;
  public String evidenceType;
  public String status;
  public Instant occurredAt;
}
