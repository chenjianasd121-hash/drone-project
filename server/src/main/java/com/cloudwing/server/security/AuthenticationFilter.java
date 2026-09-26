package com.cloudwing.server.security;

import com.cloudwing.server.common.Json;
import com.cloudwing.server.common.exception.*;
import com.cloudwing.server.identity.service.IdentityService;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.MDC;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

public class AuthenticationFilter extends OncePerRequestFilter {
  private final TokenService tokens;
  private final IdentityService identity;

  public AuthenticationFilter(TokenService tokens, IdentityService identity) {
    this.tokens = tokens;
    this.identity = identity;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    String requestId = UUID.randomUUID().toString();
    MDC.put("request_id", requestId);
    response.setHeader("X-Request-Id", requestId);
    try {
      // Public authentication endpoints must not inherit a stale session's Bearer header.
      String path = request.getRequestURI().substring(request.getContextPath().length());
      if (("POST".equals(request.getMethod())
              && java.util.Set.of(
                      "/api/v1/auth/login",
                      "/api/v1/auth/register",
                      "/api/v1/auth/password-reset/verify",
                      "/api/v1/auth/password-reset")
                  .contains(path))
          || ("GET".equals(request.getMethod())
              && java.util.Set.of("/api/v1/auth/captcha", "/api/v1/auth/registration-options")
                  .contains(path))) {
        chain.doFilter(request, response);
        return;
      }
      String header = request.getHeader("Authorization");
      if (header != null) {
        try {
          if (!header.startsWith("Bearer ")) throw new IllegalArgumentException();
          var user = identity.findEnabled(tokens.subject(header.substring(7)));
          SecurityContextHolder.getContext()
              .setAuthentication(
                  new UsernamePasswordAuthenticationToken(
                      user,
                      null,
                      user.roles().stream()
                          .map(r -> new SimpleGrantedAuthority("ROLE_" + r.name()))
                          .toList()));
        } catch (org.springframework.security.oauth2.jwt.JwtException
            | IllegalArgumentException
            | BusinessException e) {
          response.setStatus(401);
          response.setContentType("application/json");
          response.getWriter().write(Json.write(ErrorHandler.body("UNAUTHENTICATED")));
          return;
        }
      }
      chain.doFilter(request, response);
    } finally {
      MDC.remove("request_id");
      SecurityContextHolder.clearContext();
    }
  }
}
