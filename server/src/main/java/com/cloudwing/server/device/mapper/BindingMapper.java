package com.cloudwing.server.device.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.device.entity.BindingEntity;
import java.time.Instant;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface BindingMapper extends BaseMapper<BindingEntity> {
  BindingEntity lock(@Param("id") String id);

  int release(@Param("agentId") String agentId, @Param("missionId") String missionId);

  int updateEnabled(
      @Param("id") String id,
      @Param("enabled") boolean enabled,
      @Param("expected") long expected,
      @Param("updatedAt") Instant updatedAt);

  int bind(
      @Param("agentId") String agentId,
      @Param("droneId") String droneId,
      @Param("expected") long expected,
      @Param("updatedAt") Instant updatedAt);
}
