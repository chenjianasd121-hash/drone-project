package com.cloudwing.server.mission.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("command")
public class CommandEntity {
  @TableId(type = IdType.INPUT)
  public String commandId;

  public String missionId;
  public String agentId;
  public String droneId;
  public String messageId;
  public String commandType;
  public String status;
  public String errorCode;
  public String message;
  public Instant issuedAt;
  public Instant expiresAt;
  public Instant updatedAt;
  public String resultPayload;
}
