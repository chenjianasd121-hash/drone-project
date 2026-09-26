package com.cloudwing.server.device.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.device.entity.NodeEntity;
import java.time.Instant;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface NodeMapper extends BaseMapper<NodeEntity> {
  NodeEntity lock(@Param("id") String id);

  int updateStatus(
      @Param("id") String id,
      @Param("status") String status,
      @Param("expected") long expected,
      @Param("updatedAt") Instant updatedAt);

  long countActive(@Param("id") String id);
}
