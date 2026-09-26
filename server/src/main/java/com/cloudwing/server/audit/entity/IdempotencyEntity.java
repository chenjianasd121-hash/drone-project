package com.cloudwing.server.audit.entity;

import com.baomidou.mybatisplus.annotation.*;

@TableName("http_idempotency")
public class IdempotencyEntity {
  @TableId(type = IdType.INPUT)
  public String scopeHash;

  public String requestHash;
  public String responseJson;
  public Integer httpStatus;
}
