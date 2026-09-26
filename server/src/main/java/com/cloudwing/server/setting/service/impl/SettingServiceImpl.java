package com.cloudwing.server.setting.service.impl;

import com.cloudwing.server.audit.service.AuditService;
import com.cloudwing.server.common.*;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.security.Actor;
import com.cloudwing.server.setting.converter.SettingConverter;
import com.cloudwing.server.setting.entity.SettingEntity;
import com.cloudwing.server.setting.mapper.SettingMapper;
import com.cloudwing.server.setting.service.SettingService;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.math.BigDecimal;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class SettingServiceImpl implements SettingService {
  private static final Set<String> SECTIONS =
      Set.of("basic", "delivery", "notifications", "security", "data");
  private static final String REGISTRATION_ALLOWED = "registration_allowed";
  private static final String MAX_PACKAGE_WEIGHT_KG = "max_package_weight_kg";

  private final SettingMapper settings;
  private final AuditService audit;

  @Value("${cloudwing.registration-enabled:false}")
  private boolean registrationDefault;

  @Value("${cloudwing.max-weight-kg:2}")
  private BigDecimal maxWeightDefault;

  private SettingEntity require(String section) {
    if (!SECTIONS.contains(section)) throw new BusinessException(400, "INVALID_SETTING_SECTION");
    SettingEntity row = settings.selectById(section);
    if (row == null) throw BusinessException.missing();
    return row;
  }

  private ObjectNode values(SettingEntity row) {
    var value = Json.tree(row.valueJson);
    if (!value.isObject()) throw new IllegalStateException("setting JSON must be an object");
    ObjectNode object = (ObjectNode) value.deepCopy();
    if ("security".equals(row.sectionKey) && !object.has(REGISTRATION_ALLOWED))
      object.put(REGISTRATION_ALLOWED, registrationDefault);
    if ("delivery".equals(row.sectionKey) && !object.has(MAX_PACKAGE_WEIGHT_KG))
      object.put(MAX_PACKAGE_WEIGHT_KG, maxWeightDefault);
    return object;
  }

  @Override
  public AdminSetting get(String section) {
    Actor.require(RoleCode.ADMIN);
    SettingEntity row = require(section);
    return SettingConverter.adminSetting(row, values(row));
  }

  @Override
  @Transactional
  public AdminSetting update(String section, AdminSettingUpdateRequest request) {
    Actor.require(RoleCode.ADMIN);
    Checks.text(request.reason(), 500);
    if (!SECTIONS.contains(section)
        || request.values() == null
        || !request.values().isObject()
        || request.values().size() > 200) throw new BusinessException(400, "INVALID_SETTING");
    validateEffectiveValues(section, request.values());
    SettingEntity row = settings.lock(section);
    if (row == null) throw BusinessException.missing();
    Checks.version(row.version, request.expectedVersion());
    var now = Checks.now();
    if (settings.updateVersion(section, Json.write(request.values()), Actor.id(), now, row.version)
        != 1) throw BusinessException.conflict("VERSION_CONFLICT");
    audit.record(Actor.id(), "ADMIN_SETTING_UPDATED", section);
    row.version += 1;
    row.updatedAt = now;
    return SettingConverter.adminSetting(row, request.values());
  }

  private void validateEffectiveValues(
      String section, com.fasterxml.jackson.databind.JsonNode value) {
    if ("security".equals(section)
        && value.has(REGISTRATION_ALLOWED)
        && !value.path(REGISTRATION_ALLOWED).isBoolean())
      throw new BusinessException(400, "INVALID_SETTING");
    if ("delivery".equals(section) && value.has(MAX_PACKAGE_WEIGHT_KG)) {
      if (!value.path(MAX_PACKAGE_WEIGHT_KG).isNumber())
        throw new BusinessException(400, "INVALID_SETTING");
      BigDecimal limit = value.path(MAX_PACKAGE_WEIGHT_KG).decimalValue();
      if (limit.signum() <= 0
          || limit.compareTo(new BigDecimal("100")) > 0
          || limit.stripTrailingZeros().scale() > 3)
        throw new BusinessException(400, "INVALID_SETTING");
    }
  }

  @Override
  public boolean registrationEnabled(boolean fallback) {
    SettingEntity row = settings.selectById("security");
    if (row == null) return fallback;
    var value = Json.tree(row.valueJson);
    return value.has(REGISTRATION_ALLOWED)
        ? value.path(REGISTRATION_ALLOWED).asBoolean(fallback)
        : fallback;
  }

  @Override
  public BigDecimal maxWeight(BigDecimal fallback) {
    SettingEntity row = settings.selectById("delivery");
    if (row == null) return fallback;
    var value = Json.tree(row.valueJson);
    return value.has(MAX_PACKAGE_WEIGHT_KG) && value.path(MAX_PACKAGE_WEIGHT_KG).isNumber()
        ? value.path(MAX_PACKAGE_WEIGHT_KG).decimalValue()
        : fallback;
  }
}
