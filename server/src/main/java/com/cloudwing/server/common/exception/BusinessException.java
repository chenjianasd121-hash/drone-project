package com.cloudwing.server.common.exception;

public class BusinessException extends RuntimeException {
  public final int status;
  public final String code;

  public BusinessException(int status, String code) {
    super(code);
    this.status = status;
    this.code = code;
  }

  public static BusinessException conflict(String code) {
    return new BusinessException(409, code);
  }

  public static BusinessException missing() {
    return new BusinessException(404, "RESOURCE_NOT_FOUND");
  }
}
