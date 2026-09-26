package com.cloudwing.server.exception.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.exception.entity.TelemetryFactEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TelemetryFactMapper extends BaseMapper<TelemetryFactEntity> {}
