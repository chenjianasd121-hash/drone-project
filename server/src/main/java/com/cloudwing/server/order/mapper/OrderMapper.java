package com.cloudwing.server.order.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.order.entity.OrderEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface OrderMapper extends BaseMapper<OrderEntity> {
  OrderEntity lock(@org.apache.ibatis.annotations.Param("id") String id);

  int updateVersion(
      @org.apache.ibatis.annotations.Param("row") OrderEntity row,
      @org.apache.ibatis.annotations.Param("expected") long expected);
}
