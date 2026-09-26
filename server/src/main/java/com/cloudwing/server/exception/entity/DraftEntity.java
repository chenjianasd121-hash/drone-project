package com.cloudwing.server.exception.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("ops_exception_draft")
public class DraftEntity {
  @TableId(type = IdType.INPUT)
  public String draftId;

  public String exceptionId;
  public String operatorId;

  @TableField(updateStrategy = FieldStrategy.ALWAYS)
  public String method;

  public String note;
  public Long version;
  public Instant updatedAt;
}
