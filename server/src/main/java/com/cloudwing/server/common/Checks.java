package com.cloudwing.server.common;

import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.generated.state.StateMachines;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

public final class Checks {
  private Checks() {}

  public static Instant now() {
    return Instant.now().truncatedTo(ChronoUnit.MILLIS);
  }

  public static void version(long actual, long expected) {
    if (actual != expected) throw BusinessException.conflict("VERSION_CONFLICT");
  }

  public static void transition(String machine, String from, String to) {
    if (!StateMachines.allows(machine, from, to))
      throw BusinessException.conflict("STATE_TRANSITION_NOT_ALLOWED");
  }

  public static void text(String value, int max) {
    if (value == null || value.isBlank() || value.length() > max)
      throw new BusinessException(400, "INVALID_PARAMETER");
  }

  public static long offset(long page, long size) {
    if (page < 1 || page > 1000000 || size < 1 || size > 100)
      throw new BusinessException(400, "INVALID_PAGINATION");
    return (page - 1) * size;
  }

  public static long pages(long total, long size) {
    return (total + size - 1) / size;
  }
}
