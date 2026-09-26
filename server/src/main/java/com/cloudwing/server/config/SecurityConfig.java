package com.cloudwing.server.config;

import com.cloudwing.server.common.Json;
import com.cloudwing.server.common.exception.ErrorHandler;
import com.cloudwing.server.identity.service.IdentityService;
import com.cloudwing.server.security.*;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {
  @Bean
  public static PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder(10);
  }

  @Bean
  SecurityFilterChain security(HttpSecurity http, TokenService tokens, IdentityService identity)
      throws Exception {
    return http.csrf(c -> c.disable())
        .cors(c -> c.disable())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(
            a ->
                a.requestMatchers(
                        org.springframework.http.HttpMethod.POST,
                        "/api/v1/auth/login",
                        "/api/v1/auth/register",
                        "/api/v1/auth/password-reset/verify",
                        "/api/v1/auth/password-reset")
                    .permitAll()
                    .requestMatchers(
                        org.springframework.http.HttpMethod.GET,
                        "/api/v1/auth/captcha",
                        "/api/v1/auth/registration-options")
                    .permitAll()
                    .anyRequest()
                    .authenticated())
        .exceptionHandling(
            e ->
                e.authenticationEntryPoint(
                        (req, res, ex) -> {
                          res.setStatus(401);
                          res.setContentType("application/json");
                          res.getWriter().write(Json.write(ErrorHandler.body("UNAUTHENTICATED")));
                        })
                    .accessDeniedHandler(
                        (req, res, ex) -> {
                          res.setStatus(403);
                          res.setContentType("application/json");
                          res.getWriter().write(Json.write(ErrorHandler.body("FORBIDDEN")));
                        }))
        .addFilterBefore(
            new AuthenticationFilter(tokens, identity), UsernamePasswordAuthenticationFilter.class)
        .build();
  }
}
