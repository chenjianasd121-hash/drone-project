package com.cloudwing.server.device.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.math.BigDecimal;
import java.time.Instant;

@TableName("delivery_node")
public class NodeEntity {
  @TableId(type = IdType.INPUT)
  public String nodeId;

  public String stationId;
  public String nodeName;
  public String locationDescription;
  public String nodeType;
  public BigDecimal latitudeDeg;
  public BigDecimal longitudeDeg;
  public Long aprilTagId;
  public BigDecimal areaLengthMm;
  public BigDecimal areaWidthMm;
  public BigDecimal maxPayloadKg;
  public BigDecimal safetyRadiusM;
  public String status;
  public String remark;
  public Instant createdAt;
  public Instant updatedAt;
  public Long version;
}
