package com.cloudwing.server.exception.service;

import com.cloudwing.server.generated.model.*;
import java.util.List;

public interface ExceptionService {
  ExceptionPage list(
      long page, long size, String status, String severity, String type, String keyword);

  ExceptionStats stats();

  ExceptionDetail detail(String id);

  List<ExceptionDisposition> activity(long limit);

  ExceptionDraft draft(String id, String key, ExceptionDraftRequest body);

  ExceptionDisposition record(String id, String key, ExceptionDispositionRequest body);

  ExceptionAbortResult abort(String id, String key, ExceptionAbortRequest body);

  void scan();

  void observeTelemetry(MessageEnvelope envelope, TelemetryPayload payload);
}
