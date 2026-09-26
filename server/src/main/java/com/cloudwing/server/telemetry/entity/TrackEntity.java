package com.cloudwing.server.telemetry.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.Instant;

@TableName("track_point")
public class TrackEntity {
  @TableId(type = IdType.INPUT)
  public String trackPointId;

  public String missionId;
  public String droneId;
  public BigDecimal latitudeDeg;
  public BigDecimal longitudeDeg;
  public BigDecimal relativeAltitudeM;
  public BigDecimal headingDeg;
  public Instant capturedAt;
  public Boolean isSimulated;
}
