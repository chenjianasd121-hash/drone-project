package com.cloudwing.server.security;

import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.generated.model.*;
import java.util.Arrays;
import org.springframework.security.core.context.SecurityContextHolder;

public final class Actor {
  private Actor() {}

  public static CurrentUser current() {
    var auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !(auth.getPrincipal() instanceof CurrentUser user))
      throw new BusinessException(401, "UNAUTHENTICATED");
    return user;
  }

  public static String id() {
    return current().userId();
  }

  public static boolean userOnly() {
    return current().roles().equals(java.util.List.of(RoleCode.USER));
  }

  public static void require(RoleCode... roles) {
    if (Arrays.stream(roles).noneMatch(current().roles()::contains))
      throw new BusinessException(403, "FORBIDDEN");
  }

  public static void owner(String userId) {
    if (userOnly() && !id().equals(userId)) throw BusinessException.missing();
  }
}
