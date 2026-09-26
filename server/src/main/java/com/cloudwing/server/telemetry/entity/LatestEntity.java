package com.cloudwing.server.telemetry.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("telemetry_latest")
public class LatestEntity {
  @TableId(type = IdType.INPUT)
  public String droneId;

  public String payloadJson;
  public Instant capturedAt;
  public Instant receivedAt;
}
