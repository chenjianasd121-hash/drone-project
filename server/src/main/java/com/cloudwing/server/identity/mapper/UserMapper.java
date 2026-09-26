package com.cloudwing.server.identity.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.identity.entity.UserEntity;
import java.time.Instant;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper extends BaseMapper<UserEntity> {
  UserEntity lock(@Param("id") String id);

  int updateEnabled(
      @Param("id") String id,
      @Param("enabled") boolean enabled,
      @Param("expected") long expected,
      @Param("updatedAt") Instant updatedAt);

  int approveOperator(
      @Param("id") String id,
      @Param("stationId") String stationId,
      @Param("expected") long expected,
      @Param("updatedAt") Instant updatedAt);
}
