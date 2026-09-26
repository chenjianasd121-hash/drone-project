package com.cloudwing.server.identity.service;

import com.cloudwing.server.generated.model.*;

public interface IdentityService {
  RegistrationOptions registrationOptions();

  LoginResponse register(RegistrationRequest request);

  CaptchaResponse captcha(String previousId);

  LoginResponse login(LoginRequest request);

  PasswordResetVerification verifyPasswordReset(PasswordResetVerifyRequest request);

  PasswordResetResponse resetPassword(PasswordResetRequest request);

  CurrentUser findEnabled(String userId);

  CurrentUser me();

  AdminAccountPage adminAccounts(
      long page,
      long size,
      String sort,
      String direction,
      RoleCode role,
      Boolean enabled,
      String keyword);

  AdminAccountSummary createAdminAccount(String key, AdminAccountCreateRequest request);

  AdminAccountSummary setAdminAccountStatus(
      String userId, String key, AdminStatusUpdateRequest request);

  long adminAccountCount(RoleCode role, Boolean enabled);

  void approveOperator(String userId, String stationId);
}
