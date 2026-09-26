package com.cloudwing.server.mission.entity;

import com.baomidou.mybatisplus.annotation.*;
import java.time.Instant;

@TableName("mission_event")
public class EventEntity {
  @TableId(type = IdType.INPUT)
  public String eventId;

  public String missionId;
  public Long sequence;
  public String eventType;
  public String fromState;
  public String toState;
  public String reason;
  public Instant occurredAt;
  public String source;
  public Boolean isSimulated;
  public String messageId;
}
