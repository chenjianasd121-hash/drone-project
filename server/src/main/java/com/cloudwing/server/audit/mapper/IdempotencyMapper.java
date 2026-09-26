package com.cloudwing.server.audit.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.audit.entity.IdempotencyEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface IdempotencyMapper extends BaseMapper<IdempotencyEntity> {
  int claim(
      @org.apache.ibatis.annotations.Param("scope") String scope,
      @org.apache.ibatis.annotations.Param("hash") String hash,
      @org.apache.ibatis.annotations.Param("status") int status);

  IdempotencyEntity lock(@org.apache.ibatis.annotations.Param("scope") String scope);

  int lockDispatch();
}
