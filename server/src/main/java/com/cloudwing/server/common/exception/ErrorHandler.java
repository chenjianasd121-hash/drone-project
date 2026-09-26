package com.cloudwing.server.common.exception;

import com.cloudwing.server.common.*;
import com.cloudwing.server.generated.model.ErrorResponse;
import com.cloudwing.server.generated.model.ParameterErrorDetails;
import com.cloudwing.server.generated.model.ParameterViolation;
import com.fasterxml.jackson.databind.JsonMappingException;
import com.fasterxml.jackson.databind.exc.UnrecognizedPropertyException;
import jakarta.validation.ConstraintViolationException;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import org.slf4j.*;
import org.springframework.core.MethodParameter;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.util.ClassUtils;
import org.springframework.validation.method.ParameterErrors;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingRequestHeaderException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.ServletRequestBindingException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class ErrorHandler {
  private static final Logger LOG = LoggerFactory.getLogger(ErrorHandler.class);

  public static ErrorResponse body(String code) {
    return new ErrorResponse(
        code,
        code,
        java.util.Objects.requireNonNullElse(MDC.get("request_id"), "internal"),
        Checks.now(),
        null);
  }

  @ExceptionHandler(BusinessException.class)
  public ResponseEntity<ErrorResponse> business(BusinessException e) {
    return ResponseEntity.status(e.status).body(body(e.code));
  }

  @ExceptionHandler({
    HttpMessageNotReadableException.class,
    MethodArgumentNotValidException.class,
    HandlerMethodValidationException.class,
    MethodArgumentTypeMismatchException.class,
    ConstraintViolationException.class,
    ServletRequestBindingException.class,
    IllegalArgumentException.class
  })
  public ResponseEntity<ErrorResponse> invalid(Exception e) {
    List<ParameterViolation> violations = new ArrayList<>();
    if (e instanceof MissingRequestHeaderException missing) {
      violations.add(new ParameterViolation(missing.getHeaderName(), "REQUIRED_HEADER"));
    } else if (e instanceof MissingServletRequestParameterException missing) {
      violations.add(new ParameterViolation(missing.getParameterName(), "REQUIRED_PARAMETER"));
    } else if (e instanceof MethodArgumentNotValidException invalid) {
      invalid.getBindingResult().getFieldErrors().stream()
          .limit(20)
          .forEach(
              error ->
                  violations.add(
                      new ParameterViolation(
                          jsonField(invalid.getParameter().getParameterType(), error.getField()),
                          Objects.requireNonNullElse(error.getCode(), "INVALID_VALUE"))));
    } else if (e instanceof HandlerMethodValidationException invalid) {
      invalid.getParameterValidationResults().stream()
          .limit(20)
          .forEach(
              result -> {
                if (result instanceof ParameterErrors errors && errors.hasFieldErrors()) {
                  errors.getFieldErrors().stream()
                      .limit(20)
                      .forEach(
                          error ->
                              violations.add(
                                  new ParameterViolation(
                                      jsonField(
                                          result.getMethodParameter().getParameterType(),
                                          error.getField()),
                                      Objects.requireNonNullElse(
                                          error.getCode(), "INVALID_VALUE"))));
                } else
                  violations.add(
                      new ParameterViolation(
                          parameterName(result.getMethodParameter()), "CONSTRAINT_VIOLATION"));
              });
    } else if (e instanceof MethodArgumentTypeMismatchException invalid) {
      violations.add(new ParameterViolation(invalid.getName(), "INVALID_TYPE"));
    } else if (e instanceof ConstraintViolationException invalid) {
      invalid.getConstraintViolations().stream()
          .limit(20)
          .forEach(
              violation ->
                  violations.add(
                      new ParameterViolation(
                          violation.getPropertyPath().toString(), "CONSTRAINT_VIOLATION")));
    } else if (e instanceof HttpMessageNotReadableException unreadable) {
      Throwable cause = unreadable.getCause();
      if (cause instanceof JsonMappingException mapping) {
        String field =
            mapping.getPath().stream()
                .map(
                    reference ->
                        reference.getFieldName() == null
                            ? "[" + reference.getIndex() + "]"
                            : reference.getFieldName())
                .collect(Collectors.joining("."));
        if (cause instanceof UnrecognizedPropertyException unknown)
          field = unknown.getPropertyName();
        if (field.isEmpty()) field = "body";
        violations.add(
            new ParameterViolation(
                field.substring(0, Math.min(field.length(), 160)),
                cause instanceof UnrecognizedPropertyException ? "UNKNOWN_FIELD" : "INVALID_TYPE"));
      } else violations.add(new ParameterViolation("body", "INVALID_JSON"));
    }
    if (violations.isEmpty())
      violations.add(new ParameterViolation("request", "INVALID_PARAMETER"));
    var base = body("INVALID_PARAMETER");
    var details = new ParameterErrorDetails(violations.stream().limit(20).toList());
    return ResponseEntity.badRequest()
        .body(
            new ErrorResponse(
                base.errorCode(),
                base.message(),
                base.requestId(),
                base.occurredAt(),
                Json.tree(Json.write(details))));
  }

  private static String parameterName(MethodParameter parameter) {
    String direct = annotatedName(parameter);
    if (direct != null) return direct;
    if (parameter.getMethod() != null) {
      for (Class<?> api : ClassUtils.getAllInterfacesForClass(parameter.getContainingClass())) {
        try {
          var method =
              api.getMethod(
                  parameter.getMethod().getName(), parameter.getMethod().getParameterTypes());
          String inherited =
              annotatedName(new MethodParameter(method, parameter.getParameterIndex()));
          if (inherited != null) return inherited;
        } catch (NoSuchMethodException ignored) {
          // Other generated API interfaces may be implemented by the same controller.
        }
      }
    }
    return Objects.requireNonNullElse(parameter.getParameterName(), "request");
  }

  private static String jsonField(Class<?> type, String field) {
    return Json.MAPPER
        .getSerializationConfig()
        .introspect(Json.MAPPER.constructType(type))
        .findProperties()
        .stream()
        .filter(property -> property.getInternalName().equals(field))
        .map(property -> property.getName())
        .findFirst()
        .orElse(field);
  }

  private static String annotatedName(MethodParameter parameter) {
    var header = parameter.getParameterAnnotation(RequestHeader.class);
    if (header != null) return header.name().isEmpty() ? header.value() : header.name();
    var query = parameter.getParameterAnnotation(RequestParam.class);
    if (query != null) return query.name().isEmpty() ? query.value() : query.name();
    var path = parameter.getParameterAnnotation(PathVariable.class);
    if (path != null) return path.name().isEmpty() ? path.value() : path.name();
    return null;
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<ErrorResponse> conflict(Exception e) {
    return ResponseEntity.status(409).body(body("CONCURRENT_RESOURCE_CONFLICT"));
  }

  @ExceptionHandler(org.springframework.web.servlet.NoHandlerFoundException.class)
  public ResponseEntity<ErrorResponse> missing(Exception e) {
    return ResponseEntity.status(404).body(body("RESOURCE_NOT_FOUND"));
  }

  @ExceptionHandler(org.springframework.web.servlet.resource.NoResourceFoundException.class)
  public ResponseEntity<ErrorResponse> missingResource(Exception e) {
    return ResponseEntity.status(404).body(body("RESOURCE_NOT_FOUND"));
  }

  @ExceptionHandler(org.springframework.web.HttpRequestMethodNotSupportedException.class)
  public ResponseEntity<ErrorResponse> method(Exception e) {
    return ResponseEntity.status(405).body(body("METHOD_NOT_ALLOWED"));
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ErrorResponse> internal(Exception e) {
    LOG.error("Request {} failed", MDC.get("request_id"), e);
    return ResponseEntity.internalServerError().body(body("INTERNAL_ERROR"));
  }
}
