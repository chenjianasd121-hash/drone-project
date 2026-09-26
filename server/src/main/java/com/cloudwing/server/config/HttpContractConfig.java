package com.cloudwing.server.config;

import com.cloudwing.server.common.Json;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.generated.model.RoleCode;
import com.cloudwing.server.security.Actor;
import com.fasterxml.jackson.databind.*;
import com.fasterxml.jackson.databind.cfg.*;
import com.fasterxml.jackson.databind.type.LogicalType;
import jakarta.servlet.http.*;
import java.util.*;
import java.util.regex.Pattern;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.*;
import org.springframework.web.servlet.*;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
public class HttpContractConfig implements WebMvcConfigurer {
  private final JsonNode api;

  public HttpContractConfig() throws java.io.IOException {
    try (var in = getClass().getResourceAsStream("/contracts/api.json")) {
      api = Json.MAPPER.readTree(in);
    }
  }

  @Bean
  Jackson2ObjectMapperBuilderCustomizer strictJson() {
    return b ->
        b.postConfigurer(
            m -> {
              m.disable(MapperFeature.ALLOW_COERCION_OF_SCALARS);
              m.disable(DeserializationFeature.ACCEPT_FLOAT_AS_INT);
              m.enable(com.fasterxml.jackson.core.JsonParser.Feature.STRICT_DUPLICATE_DETECTION);
              m.coercionConfigFor(LogicalType.Textual)
                  .setCoercion(CoercionInputShape.Integer, CoercionAction.Fail)
                  .setCoercion(CoercionInputShape.Boolean, CoercionAction.Fail);
            });
  }

  private JsonNode resolve(JsonNode node) {
    return node.has("$ref") ? api.at(node.get("$ref").asText().substring(1)) : node;
  }

  @Override
  public void addInterceptors(InterceptorRegistry registry) {
    registry
        .addInterceptor(
            new HandlerInterceptor() {
              @Override
              public boolean preHandle(
                  HttpServletRequest request, HttpServletResponse response, Object handler) {
                var paths = api.path("paths").fields();
                while (paths.hasNext()) {
                  var path = paths.next();
                  String regex = "/api/v1" + path.getKey().replaceAll("\\{[^}]+}", "[^/]+");
                  if (!Pattern.matches(regex, request.getRequestURI())) continue;
                  JsonNode op = path.getValue().get(request.getMethod().toLowerCase(Locale.ROOT));
                  if (op == null) throw new BusinessException(405, "METHOD_NOT_ALLOWED");
                  if (!op.path("x-roles").isEmpty()) {
                    List<RoleCode> roles = new ArrayList<>();
                    op.path("x-roles").forEach(r -> roles.add(RoleCode.valueOf(r.asText())));
                    Actor.require(roles.toArray(RoleCode[]::new));
                  }
                  Set<String> allowed = new HashSet<>();
                  for (JsonNode raw : op.path("parameters")) {
                    JsonNode p = resolve(raw);
                    if (p.path("in").asText().equals("query")) allowed.add(p.path("name").asText());
                  }
                  for (var p : request.getParameterMap().entrySet()) {
                    if (!allowed.contains(p.getKey()) || p.getValue().length != 1)
                      throw new BusinessException(400, "UNKNOWN_QUERY_PARAMETER");
                  }
                  return true;
                }
                throw BusinessException.missing();
              }
            })
        .addPathPatterns("/api/v1/**");
  }
}
