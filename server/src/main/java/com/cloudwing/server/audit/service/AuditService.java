package com.cloudwing.server.audit.service;

import com.cloudwing.server.generated.model.AdminAuditLogPage;
import java.util.function.Supplier;

public interface AuditService {
  <T> T once(
      String path, String key, Object request, int status, Class<T> type, Supplier<T> action);

  void lockDispatch();

  void record(String actor, String action, String target);

  AdminAuditLogPage adminLogs(long page, long size, String sort, String direction, String keyword);

  long adminCount();
}
