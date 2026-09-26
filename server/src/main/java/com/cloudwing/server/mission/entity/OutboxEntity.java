package com.cloudwing.server.mission.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("command_outbox")
public class OutboxEntity {
  @TableId(type = IdType.INPUT)
  public String messageId;

  public String commandId;
  public String envelopeJson;
  public String deliveryStatus;
  public Integer attempts;
  public Instant attemptedAt;
  public Instant publishedAt;
  public Instant expiresAt;
  public Instant createdAt;
}
