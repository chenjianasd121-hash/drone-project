package com.cloudwing.server.admin.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.admin.entity.OperatorApplicationEntity;
import java.time.Instant;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface OperatorApplicationMapper extends BaseMapper<OperatorApplicationEntity> {
  OperatorApplicationEntity lock(@Param("id") String id);

  int review(
      @Param("id") String id,
      @Param("status") String status,
      @Param("actor") String actor,
      @Param("reason") String reason,
      @Param("userId") String userId,
      @Param("reviewedAt") Instant reviewedAt,
      @Param("expected") long expected);

  int ping();
}
