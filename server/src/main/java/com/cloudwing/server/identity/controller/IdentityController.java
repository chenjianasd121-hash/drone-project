package com.cloudwing.server.identity.controller;

import com.cloudwing.server.generated.api.AuthApi;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.identity.service.IdentityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class IdentityController implements AuthApi {
  private final IdentityService service;

  @Override
  public ResponseEntity<RegistrationOptions> getRegistrationOptions() {
    return ResponseEntity.ok()
        .header("Cache-Control", "no-store")
        .body(service.registrationOptions());
  }

  @Override
  public ResponseEntity<LoginResponse> registerAccount(RegistrationRequest body) {
    return ResponseEntity.created(java.net.URI.create("/api/v1/auth/me"))
        .header("Cache-Control", "no-store")
        .body(service.register(body));
  }

  @Override
  public ResponseEntity<CaptchaResponse> getLoginCaptcha(String previousId) {
    return ResponseEntity.ok()
        .header("Cache-Control", "no-store")
        .body(service.captcha(previousId));
  }

  @Override
  public ResponseEntity<LoginResponse> login(LoginRequest body) {
    return ResponseEntity.ok().header("Cache-Control", "no-store").body(service.login(body));
  }

  @Override
  public ResponseEntity<PasswordResetVerification> verifyPasswordReset(
      PasswordResetVerifyRequest body) {
    return ResponseEntity.ok()
        .header("Cache-Control", "no-store")
        .body(service.verifyPasswordReset(body));
  }

  @Override
  public ResponseEntity<PasswordResetResponse> resetPassword(PasswordResetRequest body) {
    return ResponseEntity.ok()
        .header("Cache-Control", "no-store")
        .body(service.resetPassword(body));
  }

  @Override
  public ResponseEntity<CurrentUser> getCurrentUser() {
    return ResponseEntity.ok().header("Cache-Control", "no-store").body(service.me());
  }
}
