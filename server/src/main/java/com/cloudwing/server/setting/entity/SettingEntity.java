package com.cloudwing.server.setting.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("admin_setting")
public class SettingEntity {
  @TableId(type = IdType.INPUT)
  public String sectionKey;

  public String valueJson;
  public Long version;
  public String updatedBy;
  public Instant updatedAt;
}
