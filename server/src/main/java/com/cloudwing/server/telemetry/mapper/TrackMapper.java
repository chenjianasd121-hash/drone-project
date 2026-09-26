package com.cloudwing.server.telemetry.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.telemetry.entity.TrackEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TrackMapper extends BaseMapper<TrackEntity> {}
