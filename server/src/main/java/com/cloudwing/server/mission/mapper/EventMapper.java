package com.cloudwing.server.mission.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.mission.entity.EventEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface EventMapper extends BaseMapper<EventEntity> {}
