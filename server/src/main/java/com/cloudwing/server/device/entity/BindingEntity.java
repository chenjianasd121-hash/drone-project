package com.cloudwing.server.device.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("drone_agent")
public class BindingEntity {
  @TableId(type = IdType.INPUT)
  public String agentId;

  public String agentName;
  public String agentIdentifier;
  public String agentType;
  public String droneId;
  public String agentVersion;
  public String configVersion;
  public String protocol;
  public String status;
  public String activeMissionId;
  public Instant lastHeartbeatAt;
  public Instant heartbeatValidUntil;
  public Instant healthAt;
  public Boolean isHealthy;
  public Boolean isReconciliationRequired;
  public Boolean isEnabled;
  public String remark;
  public Instant createdAt;
  public Instant updatedAt;
  public Long version;
}
