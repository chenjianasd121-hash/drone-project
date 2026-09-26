package com.cloudwing.server.security;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.cloudwing.server.common.Checks;
import com.cloudwing.server.config.HttpContractConfig;
import com.cloudwing.server.config.SecurityConfig;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.identity.controller.IdentityController;
import com.cloudwing.server.identity.service.IdentityService;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = IdentityController.class)
@Import({SecurityConfig.class, HttpContractConfig.class})
class SecureHttpSecurityTest {
  @Autowired MockMvc http;
  @MockitoBean IdentityService identity;
  @MockitoBean TokenService tokens;

  @Test
  void removedDebugAuthenticationArtifactsAreAbsent() {
    var loader = getClass().getClassLoader();
    org.assertj.core.api.Assertions.assertThat(loader.getResource("application-local-debug.yml"))
        .isNull();
    org.assertj.core.api.Assertions.assertThat(
            loader.getResource("com/cloudwing/server/security/LocalDebugAccess.class"))
        .isNull();
  }

  @Test
  void defaultModeStillRequiresTokenAndIgnoresDebugRole() throws Exception {
    http.perform(get("/api/v1/auth/me").header("X-CloudWing-Debug-Role", "ADMIN"))
        .andExpect(status().isUnauthorized());
    verifyNoInteractions(identity);
  }

  @Test
  void badTokenIsRejectedOutsideLogin() throws Exception {
    when(tokens.subject("invalid")).thenThrow(new JwtException("invalid"));
    http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer invalid"))
        .andExpect(status().isUnauthorized());
    verifyNoInteractions(identity);
  }

  @Test
  void anonymousLoginIgnoresInheritedStaleToken() throws Exception {
    when(identity.login(any()))
        .thenReturn(
            new LoginResponse(
                "test-token",
                Checks.now().plusSeconds(900),
                "demo_user",
                "demo",
                List.of(RoleCode.USER)));
    http.perform(
            post("/api/v1/auth/login")
                .header("Authorization", "Bearer {{access_token}}")
                .contentType("application/json")
                .content("{\"username\":\"demo_user\",\"password\":\"test-only\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.access_token").value("test-token"));
    verifyNoInteractions(tokens);
  }

  @Test
  void validJwtStillLoadsCurrentAccount() throws Exception {
    var user = new CurrentUser("demo_user", "demo", List.of(RoleCode.USER));
    when(tokens.subject("valid-test-token")).thenReturn("demo_user");
    when(identity.findEnabled("demo_user")).thenReturn(user);
    when(identity.me()).thenAnswer(invocation -> Actor.current());
    http.perform(get("/api/v1/auth/me").header("Authorization", "Bearer valid-test-token"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.roles[0]").value("USER"));
    verify(identity).findEnabled("demo_user");
  }
}
