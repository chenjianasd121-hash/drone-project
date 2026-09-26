package com.cloudwing.server.exception.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.exception.entity.ExceptionEntity;
import org.apache.ibatis.annotations.*;

@Mapper
public interface ExceptionMapper extends BaseMapper<ExceptionEntity> {
  @Select("SELECT * FROM ops_exception WHERE exception_id=#{id} FOR UPDATE")
  ExceptionEntity lock(@Param("id") String id);
}
