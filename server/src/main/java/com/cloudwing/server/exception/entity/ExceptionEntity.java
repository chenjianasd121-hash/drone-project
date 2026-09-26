package com.cloudwing.server.exception.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("ops_exception")
public class ExceptionEntity {
  @TableId(type = IdType.INPUT)
  public String exceptionId;

  public String exceptionNo;
  public String type;
  public String severity;
  public String status;
  public String title;
  public String description;
  public String riskDescription;
  public String missionId;
  public String orderId;
  public String droneId;
  public String agentId;
  public String sourceKind;
  public String sourceEventId;
  public String sourceSnapshot;
  public String dedupKey;
  public Boolean isSimulated;
  public Instant detectedAt;
  public Instant lastSeenAt;
  public Instant conditionResolvedAt;
  public Instant closedAt;
  public Long version;
}
