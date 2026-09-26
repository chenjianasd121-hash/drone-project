package com.cloudwing.server.setting.service;

import com.cloudwing.server.generated.model.*;
import java.math.BigDecimal;

public interface SettingService {
  AdminSetting get(String section);

  AdminSetting update(String section, AdminSettingUpdateRequest request);

  boolean registrationEnabled(boolean fallback);

  BigDecimal maxWeight(BigDecimal fallback);
}
