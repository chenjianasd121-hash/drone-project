package com.cloudwing.server.identity.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.cloudwing.server.common.Checks;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.identity.converter.IdentityConverter;
import com.cloudwing.server.identity.entity.UserEntity;
import com.cloudwing.server.identity.mapper.UserMapper;
import com.cloudwing.server.identity.service.IdentityService;
import com.cloudwing.server.security.*;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class IdentityServiceImpl implements IdentityService {
  private final UserMapper users;
  private final PasswordEncoder encoder;
  private final TokenService tokens;
  private final CaptchaService captchas;
  private final PasswordResetTokenService passwordResets;
  private final com.cloudwing.server.device.service.DeviceService devices;
  private final com.cloudwing.server.audit.service.AuditService audit;
  private final com.cloudwing.server.setting.service.SettingService settings;
  private static final String AGREEMENT_VERSION = "2026-09-09-v1";

  @Value("${cloudwing.registration-enabled:false}")
  private boolean registrationEnabled;

  @Value("${cloudwing.operator-registration-invite-code:}")
  private String operatorInviteCode;

  @Value("${cloudwing.development-sms-code-enabled:false}")
  private boolean developmentSmsCodeEnabled;

  private final Deque<Long> attempts = new ArrayDeque<>();
  private final Deque<Long> registrations = new ArrayDeque<>();
  private final Deque<Long> passwordResetAttempts = new ArrayDeque<>();

  @Override
  public RegistrationOptions registrationOptions() {
    boolean enabled =
        settings.registrationEnabled(registrationEnabled) && developmentSmsCodeEnabled;
    return new RegistrationOptions(
        enabled,
        enabled && !operatorInviteCode.isBlank(),
        AGREEMENT_VERSION,
        AGREEMENT_VERSION,
        enabled
            ? devices.registrationLocations()
            : new RegistrationLocations(List.of(), List.of()));
  }

  @Override
  @org.springframework.transaction.annotation.Transactional
  public LoginResponse register(RegistrationRequest request) {
    throttle(registrations, "REGISTRATION_RATE_LIMITED");
    if (!settings.registrationEnabled(registrationEnabled) || !developmentSmsCodeEnabled)
      throw new BusinessException(403, "REGISTRATION_DISABLED");
    if (!Boolean.TRUE.equals(request.agreed())
        || !AGREEMENT_VERSION.equals(request.termsVersion())
        || !AGREEMENT_VERSION.equals(request.privacyVersion()))
      throw new BusinessException(400, "AGREEMENT_REQUIRED");
    if (!"1234".equals(request.smsCode())) throw new BusinessException(400, "SMS_CODE_INVALID");
    Checks.text(request.phone(), 11);
    if (!request.phone().matches("1[3-9][0-9]{9}"))
      throw new BusinessException(400, "INVALID_PHONE");
    Checks.text(request.displayName(), 100);
    Checks.text(request.password(), 18);
    if (!request.password().matches("(?s)(?=.*[A-Za-z])(?=.*[0-9]).{8,18}")
        || request.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new BusinessException(400, "INVALID_REGISTRATION_PASSWORD");
    if (!Set.of("USER", "OPERATOR").contains(Objects.toString(request.role(), "")))
      throw new BusinessException(400, "INVALID_REGISTRATION_ROLE");
    boolean operator = "OPERATOR".equals(request.role());
    if (operator) {
      if (operatorInviteCode.isBlank()
          || !java.security.MessageDigest.isEqual(
              operatorInviteCode.getBytes(java.nio.charset.StandardCharsets.UTF_8),
              Objects.toString(request.invitationCode(), "")
                  .getBytes(java.nio.charset.StandardCharsets.UTF_8)))
        throw new BusinessException(403, "INVALID_INVITATION_CODE");
      Checks.text(request.stationId(), 64);
      if (request.preferredNodeId() != null) throw new BusinessException(400, "INVALID_PARAMETER");
    } else if (request.stationId() != null || request.invitationCode() != null)
      throw new BusinessException(400, "INVALID_PARAMETER");
    devices.validateRegistrationLocations(request.preferredNodeId(), request.stationId());
    if (users.selectCount(
            new QueryWrapper<UserEntity>()
                .eq("username", request.phone())
                .or()
                .eq("phone", request.phone()))
        > 0) throw BusinessException.conflict("ACCOUNT_ALREADY_EXISTS");
    UserEntity user = new UserEntity();
    user.userId = UUID.randomUUID().toString();
    user.username = request.phone();
    user.phone = request.phone();
    user.displayName = request.displayName().trim();
    user.passwordHash = encoder.encode(request.password());
    user.roleCode = request.role();
    user.isEnabled = true;
    user.preferredNodeId = request.preferredNodeId();
    user.stationId = request.stationId();
    user.termsVersion = request.termsVersion();
    user.privacyVersion = request.privacyVersion();
    user.termsAcceptedAt = Checks.now();
    user.version = 0L;
    user.createdAt = user.termsAcceptedAt;
    user.updatedAt = user.termsAcceptedAt;
    try {
      users.insert(user);
    } catch (org.springframework.dao.DuplicateKeyException e) {
      throw BusinessException.conflict("ACCOUNT_ALREADY_EXISTS");
    }
    audit.record(
        user.userId, operator ? "OPERATOR_REGISTERED_BY_INVITE" : "USER_REGISTERED", user.userId);
    var now = Checks.now();
    return new LoginResponse(
        tokens.issue(user.userId, now),
        now.plusSeconds(tokens.seconds),
        user.userId,
        user.displayName,
        List.of(RoleCode.valueOf(user.roleCode)));
  }

  @Override
  public CaptchaResponse captcha(String previousId) {
    return captchas.create(previousId);
  }

  private synchronized void throttle(Deque<Long> attempts, String code) {
    long now = System.currentTimeMillis();
    while (!attempts.isEmpty() && attempts.peek() < now - 60000) attempts.remove();
    if (attempts.size() >= 60) throw new BusinessException(429, code);
    attempts.add(now);
  }

  @Override
  public LoginResponse login(LoginRequest request) {
    throttle(attempts, "LOGIN_RATE_LIMITED");
    Checks.text(request.username(), 100);
    Checks.text(request.password(), 72);
    boolean imageVerification = request.captchaId() != null || request.captchaCode() != null;
    if (imageVerification) captchas.verify(request.captchaId(), request.captchaCode());
    String account = request.username().trim();
    List<UserEntity> matches =
        users.selectList(
            new QueryWrapper<UserEntity>()
                .eq("username", account)
                .or()
                .eq("phone", account)
                .last("LIMIT 2"));
    // Reject ambiguous aliases rather than selecting another account with a matching phone.
    UserEntity e = matches.size() == 1 ? matches.get(0) : null;
    String hash =
        e == null ? "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy" : e.passwordHash;
    boolean valid = encoder.matches(request.password(), hash);
    if (!valid || e == null || !e.isEnabled)
      throw new BusinessException(401, "INVALID_CREDENTIALS");
    var current = IdentityConverter.current(e);
    if (!imageVerification) {
      if (!current.roles().equals(List.of(RoleCode.USER)))
        throw new BusinessException(400, "CAPTCHA_INVALID");
      if (!developmentSmsCodeEnabled) throw new BusinessException(400, "SMS_NOT_CONFIGURED");
      if (!"1234".equals(request.smsCode())) throw new BusinessException(400, "SMS_CODE_INVALID");
    }
    var now = Checks.now();
    return new LoginResponse(
        tokens.issue(e.userId, now),
        now.plusSeconds(tokens.seconds),
        e.userId,
        e.displayName,
        current.roles());
  }

  @Override
  public PasswordResetVerification verifyPasswordReset(PasswordResetVerifyRequest request) {
    throttle(passwordResetAttempts, "PASSWORD_RESET_RATE_LIMITED");
    if (!developmentSmsCodeEnabled) throw new BusinessException(403, "PASSWORD_RESET_DISABLED");
    captchas.verify(request.captchaId(), request.captchaCode());
    Checks.text(request.phone(), 11);
    if (!request.phone().matches("1[3-9][0-9]{9}"))
      throw new BusinessException(400, "INVALID_PHONE");
    if (!"1234".equals(request.smsCode())) throw new BusinessException(400, "SMS_CODE_INVALID");
    List<UserEntity> matches =
        users.selectList(
            new QueryWrapper<UserEntity>()
                .eq("phone", request.phone())
                .eq("role_code", "USER")
                .eq("is_enabled", true)
                .last("LIMIT 2"));
    if (matches.size() != 1) throw new BusinessException(401, "PASSWORD_RESET_IDENTITY_INVALID");
    UserEntity user = matches.get(0);
    return passwordResets.issue(user.userId, user.phone);
  }

  @Override
  @org.springframework.transaction.annotation.Transactional
  public PasswordResetResponse resetPassword(PasswordResetRequest request) {
    throttle(passwordResetAttempts, "PASSWORD_RESET_RATE_LIMITED");
    Checks.text(request.newPassword(), 20);
    if (!request.newPassword().matches("(?s)(?=.*[A-Za-z])(?=.*[0-9]).{8,20}")
        || request.newPassword().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new BusinessException(400, "INVALID_RESET_PASSWORD");
    String userId = passwordResets.inspect(request.resetToken());
    UserEntity user = users.selectById(userId);
    if (user == null || !Boolean.TRUE.equals(user.isEnabled) || !"USER".equals(user.roleCode))
      throw new BusinessException(401, "PASSWORD_RESET_TOKEN_INVALID");
    if (encoder.matches(request.newPassword(), user.passwordHash))
      throw BusinessException.conflict("PASSWORD_UNCHANGED");
    passwordResets.consume(request.resetToken());
    user.passwordHash = encoder.encode(request.newPassword());
    users.updateById(user);
    var resetAt = Checks.now();
    audit.record(user.userId, "PASSWORD_RESET", user.userId);
    return new PasswordResetResponse(resetAt);
  }

  @Override
  public CurrentUser findEnabled(String id) {
    UserEntity e = users.selectById(id);
    if (e == null || !e.isEnabled) throw new BusinessException(401, "UNAUTHENTICATED");
    return IdentityConverter.current(e);
  }

  @Override
  public CurrentUser me() {
    return findEnabled(Actor.id());
  }

  @Override
  public AdminAccountPage adminAccounts(
      long page,
      long size,
      String sort,
      String direction,
      RoleCode role,
      Boolean enabled,
      String keyword) {
    Actor.require(RoleCode.ADMIN);
    long offset = Checks.offset(page, size);
    if (!Set.of("created_at", "display_name", "user_id").contains(sort)
        || !Set.of("asc", "desc").contains(direction))
      throw new BusinessException(400, "INVALID_SORT");
    var query = new QueryWrapper<UserEntity>();
    if (role != null) query.eq("role_code", role.name());
    if (enabled != null) query.eq("is_enabled", enabled);
    if (keyword != null && !keyword.isBlank()) {
      Checks.text(keyword, 100);
      String value =
          "%" + keyword.trim().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
      query.and(
          q ->
              q.apply("user_id LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("username LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("display_name LIKE {0} ESCAPE '!'", value)
                  .or()
                  .apply("phone LIKE {0} ESCAPE '!'", value));
    }
    long total = users.selectCount(query);
    query
        .orderBy(true, "asc".equals(direction), sort, "user_id")
        .last("LIMIT " + size + " OFFSET " + offset);
    return new AdminAccountPage(
        users.selectList(query).stream().map(IdentityConverter::admin).toList(),
        page,
        size,
        total,
        Checks.pages(total, size));
  }

  @Override
  @org.springframework.transaction.annotation.Transactional
  public AdminAccountSummary createAdminAccount(String key, AdminAccountCreateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/accounts",
        key,
        request,
        201,
        AdminAccountSummary.class,
        () -> {
          Checks.text(request.displayName(), 100);
          Checks.text(request.phone(), 11);
          Checks.text(request.reason(), 500);
          if (!request.phone().matches("1[3-9][0-9]{9}")
              || !Set.of("USER", "OPERATOR").contains(request.role()))
            throw new BusinessException(400, "INVALID_PARAMETER");
          if ("USER".equals(request.role())) {
            if (request.stationId() != null) throw new BusinessException(400, "INVALID_PARAMETER");
          } else if (request.stationId() == null || request.preferredNodeId() != null)
            throw new BusinessException(400, "INVALID_PARAMETER");
          devices.validateRegistrationLocations(request.preferredNodeId(), request.stationId());
          if (users.selectCount(
                  new QueryWrapper<UserEntity>()
                      .eq("username", request.phone())
                      .or()
                      .eq("phone", request.phone()))
              > 0) throw BusinessException.conflict("ACCOUNT_ALREADY_EXISTS");
          var now = Checks.now();
          var user = new UserEntity();
          user.userId = UUID.randomUUID().toString();
          user.username = request.phone();
          user.phone = request.phone();
          user.passwordHash = encoder.encode(UUID.randomUUID() + "-CloudWing-1");
          user.displayName = request.displayName().trim();
          user.roleCode = request.role();
          user.isEnabled = request.isEnabled();
          user.preferredNodeId = request.preferredNodeId();
          user.stationId = request.stationId();
          user.version = 0L;
          user.createdAt = now;
          user.updatedAt = now;
          try {
            users.insert(user);
          } catch (org.springframework.dao.DuplicateKeyException e) {
            throw BusinessException.conflict("ACCOUNT_ALREADY_EXISTS");
          }
          audit.record(Actor.id(), "ADMIN_ACCOUNT_CREATED", user.userId);
          return IdentityConverter.admin(user);
        });
  }

  @Override
  @org.springframework.transaction.annotation.Transactional
  public AdminAccountSummary setAdminAccountStatus(
      String userId, String key, AdminStatusUpdateRequest request) {
    Actor.require(RoleCode.ADMIN);
    return audit.once(
        "/api/v1/admin/accounts/" + userId + "/status",
        key,
        request,
        200,
        AdminAccountSummary.class,
        () -> {
          Checks.text(request.reason(), 500);
          var user = users.lock(userId);
          if (user == null) throw BusinessException.missing();
          Checks.version(user.version, request.expectedVersion());
          if (userId.equals(Actor.id()) && !request.enabled())
            throw BusinessException.conflict("CANNOT_DISABLE_CURRENT_ADMIN");
          if (users.updateEnabled(userId, request.enabled(), user.version, Checks.now()) != 1)
            throw BusinessException.conflict("VERSION_CONFLICT");
          audit.record(
              Actor.id(), request.enabled() ? "ACCOUNT_ENABLED" : "ACCOUNT_DISABLED", userId);
          return IdentityConverter.admin(users.selectById(userId));
        });
  }

  @Override
  public long adminAccountCount(RoleCode role, Boolean enabled) {
    Actor.require(RoleCode.ADMIN);
    var query = new QueryWrapper<UserEntity>();
    if (role != null) query.eq("role_code", role.name());
    if (enabled != null) query.eq("is_enabled", enabled);
    return users.selectCount(query);
  }

  @Override
  @org.springframework.transaction.annotation.Transactional
  public void approveOperator(String userId, String stationId) {
    Actor.require(RoleCode.ADMIN);
    devices.validateRegistrationLocations(null, stationId);
    var user = users.lock(userId);
    if (user == null) throw BusinessException.missing();
    if (users.approveOperator(userId, stationId, user.version, Checks.now()) != 1)
      throw BusinessException.conflict("VERSION_CONFLICT");
  }
}
