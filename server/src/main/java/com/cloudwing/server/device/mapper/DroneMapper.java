package com.cloudwing.server.device.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.device.entity.DroneEntity;
import java.time.Instant;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface DroneMapper extends BaseMapper<DroneEntity> {
  DroneEntity lock(@Param("id") String id);

  int updateEnabled(
      @Param("id") String id,
      @Param("enabled") boolean enabled,
      @Param("expected") long expected,
      @Param("updatedAt") Instant updatedAt);
}
