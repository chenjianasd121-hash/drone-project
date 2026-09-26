package com.cloudwing.server.admin.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("operator_application")
public class OperatorApplicationEntity {
  @TableId(type = IdType.INPUT)
  public String applicationId;

  public String userId;
  public String applicantName;
  public String phone;
  public String stationId;
  public String statement;
  public String status;
  public Boolean invitationCodeVerified;
  public String reviewedBy;
  public String reviewReason;
  public Instant reviewedAt;
  public Long version;
  public Instant createdAt;
  public Instant updatedAt;
}
