package com.cloudwing.server.mission.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.mission.entity.MissionEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface MissionMapper extends BaseMapper<MissionEntity> {
  int updateVersion(
      @org.apache.ibatis.annotations.Param("row") MissionEntity row,
      @org.apache.ibatis.annotations.Param("expected") long expected);
}
