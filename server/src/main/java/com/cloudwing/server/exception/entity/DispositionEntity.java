package com.cloudwing.server.exception.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("ops_exception_record")
public class DispositionEntity {
  @TableId(type = IdType.INPUT)
  public String recordId;

  public String exceptionId;
  public String exceptionTitle;
  public String operatorId;
  public String operatorName;
  public String method;
  public String note;
  public String resultStatus;
  public String commandId;
  public Instant createdAt;
}
