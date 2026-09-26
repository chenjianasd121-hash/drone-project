package com.cloudwing.server.security;

import com.cloudwing.server.common.Checks;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.generated.model.PasswordResetVerification;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

@Component
public class PasswordResetTokenService {
  private static final long TOKEN_SECONDS = 300;
  private final SecureRandom random = new SecureRandom();
  private final Map<String, Challenge> challenges = new ConcurrentHashMap<>();

  public PasswordResetVerification issue(String userId, String phone) {
    cleanup();
    byte[] bytes = new byte[32];
    random.nextBytes(bytes);
    String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    Instant expiresAt = Checks.now().plusSeconds(TOKEN_SECONDS);
    challenges.put(fingerprint(token), new Challenge(userId, expiresAt));
    return new PasswordResetVerification(token, mask(phone), expiresAt);
  }

  public String consume(String token) {
    Checks.text(token, 256);
    Challenge challenge = challenges.remove(fingerprint(token));
    requireActive(challenge);
    return challenge.userId();
  }

  public String inspect(String token) {
    Checks.text(token, 256);
    Challenge challenge = challenges.get(fingerprint(token));
    requireActive(challenge);
    return challenge.userId();
  }

  private void cleanup() {
    Instant now = Checks.now();
    challenges.entrySet().removeIf(entry -> !entry.getValue().expiresAt().isAfter(now));
  }

  private static void requireActive(Challenge challenge) {
    if (challenge == null || !challenge.expiresAt().isAfter(Checks.now()))
      throw new BusinessException(401, "PASSWORD_RESET_TOKEN_INVALID");
  }

  private static String fingerprint(String token) {
    try {
      return HexFormat.of()
          .formatHex(
              MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
    } catch (java.security.NoSuchAlgorithmException e) {
      throw new IllegalStateException(e);
    }
  }

  private static String mask(String phone) {
    return phone.substring(0, 3) + "****" + phone.substring(7);
  }

  private record Challenge(String userId, Instant expiresAt) {}
}
