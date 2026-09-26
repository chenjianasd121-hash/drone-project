package com.cloudwing.server.identity.converter;

import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.identity.entity.UserEntity;
import java.util.List;

public final class IdentityConverter {
  private IdentityConverter() {}

  public static CurrentUser current(UserEntity e) {
    return new CurrentUser(e.userId, e.displayName, List.of(RoleCode.valueOf(e.roleCode)));
  }

  public static AdminAccountSummary admin(UserEntity e) {
    return new AdminAccountSummary(
        e.userId,
        e.username,
        e.phone,
        e.displayName,
        RoleCode.valueOf(e.roleCode),
        e.isEnabled,
        e.preferredNodeId,
        e.stationId,
        e.version,
        e.createdAt,
        e.updatedAt);
  }
}
