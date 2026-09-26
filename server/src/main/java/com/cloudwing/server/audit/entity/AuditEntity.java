package com.cloudwing.server.audit.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("audit_log")
public class AuditEntity {
  @TableId(type = IdType.INPUT)
  public String auditId;

  public String actorId;
  public String action;
  public String targetId;
  public String module;
  public String level;
  public String result;
  public String sourceIp;
  public String details;
  public Instant occurredAt;
}
