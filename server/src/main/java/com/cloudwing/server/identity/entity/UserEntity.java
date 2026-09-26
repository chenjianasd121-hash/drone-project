package com.cloudwing.server.identity.entity;

import com.baomidou.mybatisplus.annotation.*;

@TableName("user_account")
public class UserEntity {
  @TableId(type = IdType.INPUT)
  public String userId;

  public String username;
  public String phone;
  public String passwordHash;
  public String displayName;
  public String roleCode;
  public Boolean isEnabled;
  public String preferredNodeId;
  public String stationId;
  public String termsVersion;
  public String privacyVersion;
  public java.time.Instant termsAcceptedAt;
  public Long version;
  public java.time.Instant createdAt;
  public java.time.Instant updatedAt;
}
