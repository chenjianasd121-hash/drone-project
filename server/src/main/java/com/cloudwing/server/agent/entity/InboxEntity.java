package com.cloudwing.server.agent.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("message_inbox")
public class InboxEntity {
  @TableId(type = IdType.INPUT)
  public String messageId;

  public String messageType;
  public String agentId;
  public String topic;
  public String payloadHash;
  public String envelopeJson;
  public Instant receivedAt;
}
