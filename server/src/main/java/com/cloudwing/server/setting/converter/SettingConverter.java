package com.cloudwing.server.setting.converter;

import com.cloudwing.server.generated.model.AdminSetting;
import com.cloudwing.server.setting.entity.SettingEntity;
import com.fasterxml.jackson.databind.JsonNode;

public final class SettingConverter {
  private SettingConverter() {}

  public static AdminSetting adminSetting(SettingEntity entity, JsonNode values) {
    return new AdminSetting(entity.sectionKey, values, entity.version, entity.updatedAt);
  }
}
