package com.cloudwing.server.device.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.Instant;

@TableName("delivery_station")
public class StationEntity {
  @TableId(type = IdType.INPUT)
  public String stationId;

  public String stationName;
  public BigDecimal latitudeDeg;
  public BigDecimal longitudeDeg;
  public String status;
  public Instant createdAt;
  public Instant updatedAt;
  public Long version;
}
