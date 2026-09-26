package com.cloudwing.server.exception.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("ops_exception_telemetry")
public class TelemetryFactEntity {
  @TableId(type = IdType.INPUT)
  public String missionId;

  public String droneId;
  public String agentId;
  public String messageId;
  public String payloadJson;
  public Instant capturedAt;
}
