package com.cloudwing.server.security;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;

@Component
public class TokenService {
  private final JwtEncoder encoder;
  private final JwtDecoder decoder;
  public final long seconds;

  public TokenService(
      @Value("${cloudwing.jwt-secret}") String secret,
      @Value("${cloudwing.token-seconds}") long seconds) {
    if (secret.getBytes(StandardCharsets.UTF_8).length < 32)
      throw new IllegalArgumentException("JWT secret must be at least 32 bytes");
    this.seconds = seconds;
    var key = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
    encoder = new NimbusJwtEncoder(new ImmutableSecret<>(key));
    var nimbus = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    nimbus.setJwtValidator(
        new DelegatingOAuth2TokenValidator<>(
            JwtValidators.createDefaultWithIssuer("cloudwing"),
            jwt ->
                jwt.getAudience().contains("cloudwing-api")
                    ? OAuth2TokenValidatorResult.success()
                    : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"))));
    decoder = nimbus;
  }

  public String issue(String userId, Instant now) {
    var claims =
        JwtClaimsSet.builder()
            .issuer("cloudwing")
            .audience(List.of("cloudwing-api"))
            .subject(userId)
            .issuedAt(now)
            .expiresAt(now.plusSeconds(seconds))
            .build();
    return encoder
        .encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
        .getTokenValue();
  }

  public String subject(String token) {
    return decoder.decode(token).getSubject();
  }
}
