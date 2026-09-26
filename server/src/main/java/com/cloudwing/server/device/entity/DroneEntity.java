package com.cloudwing.server.device.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.Instant;

@TableName("drone")
public class DroneEntity {
  @TableId(type = IdType.INPUT)
  public String droneId;

  public String droneName;
  public String serialNumber;
  public String model;
  public String flightControllerType;
  public String deviceSource;
  public String stationId;
  public BigDecimal maxPayloadKg;
  public Long enduranceMinutes;
  public BigDecimal maxRangeKm;
  public String businessPurpose;
  public String remark;
  public Boolean isEnabled;
  public Instant createdAt;
  public Instant updatedAt;
  public Long version;
}
