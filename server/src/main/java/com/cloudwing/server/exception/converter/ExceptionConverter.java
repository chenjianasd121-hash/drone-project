package com.cloudwing.server.exception.converter;

import com.cloudwing.server.exception.entity.*;
import com.cloudwing.server.generated.model.*;

public final class ExceptionConverter {
  private ExceptionConverter() {}

  public static ExceptionSummary summary(ExceptionEntity e) {
    return new ExceptionSummary(
        e.exceptionId,
        e.exceptionNo,
        e.type,
        e.severity,
        e.status,
        e.title,
        e.description,
        e.missionId,
        e.orderId,
        e.droneId,
        e.agentId,
        e.isSimulated,
        e.detectedAt,
        e.lastSeenAt,
        e.conditionResolvedAt,
        e.closedAt,
        e.version);
  }

  public static ExceptionDisposition record(DispositionEntity e) {
    return new ExceptionDisposition(
        e.recordId,
        e.exceptionId,
        e.exceptionTitle,
        e.operatorId,
        e.operatorName,
        e.method,
        e.note,
        e.resultStatus,
        e.commandId,
        e.createdAt);
  }

  public static ExceptionDraft draft(DraftEntity e) {
    return e == null
        ? new ExceptionDraft(null, "", 0L, null)
        : new ExceptionDraft(e.method, e.note, e.version, e.updatedAt);
  }
}
