package com.cloudwing.server.setting.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cloudwing.server.setting.entity.SettingEntity;
import java.time.Instant;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface SettingMapper extends BaseMapper<SettingEntity> {
  SettingEntity lock(@Param("section") String section);

  int updateVersion(
      @Param("section") String section,
      @Param("valueJson") String valueJson,
      @Param("actor") String actor,
      @Param("updatedAt") Instant updatedAt,
      @Param("expected") long expected);
}
