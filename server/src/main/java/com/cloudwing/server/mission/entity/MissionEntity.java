package com.cloudwing.server.mission.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.Instant;

@TableName("mission")
public class MissionEntity {
  @TableId(type = IdType.INPUT)
  public String missionId;

  public String orderId;
  public String userId;
  public String droneId;
  public String agentId;
  public String status;
  public BigDecimal targetLatitudeDeg;
  public BigDecimal targetLongitudeDeg;
  public Long targetAprilTagId;
  public String configVersion;
  public Long lastEventSequence;
  public Long version;
  public String frozenSnapshot;
  public String reportedSnapshot;
  public String startCommandId;
  public Boolean isReconciliationRequired;
  public Boolean hasEventGap;
  public Boolean queryRequested;
  public String activeOrderKey;
  public String activeDroneKey;
  public String activeAgentKey;
  public Instant createdAt;
  public Instant updatedAt;
}
