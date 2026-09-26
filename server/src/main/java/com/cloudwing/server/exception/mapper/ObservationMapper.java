package com.cloudwing.server.exception.mapper;

import com.cloudwing.server.exception.entity.ObservationEntity;
import java.time.Instant;
import java.util.List;
import org.apache.ibatis.annotations.*;

@Mapper
public interface ObservationMapper {
  List<ObservationEntity> active();

  List<ObservationEntity> failures();

  ObservationEntity mission(@Param("id") String id);

  void resolveFinished(@Param("now") Instant now);
}
