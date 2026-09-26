package com.cloudwing.server.admin.converter;

import com.cloudwing.server.admin.entity.OperatorApplicationEntity;
import com.cloudwing.server.generated.model.AdminOperatorApplicationSummary;

public final class AdminConverter {
  private AdminConverter() {}

  public static AdminOperatorApplicationSummary application(OperatorApplicationEntity entity) {
    return new AdminOperatorApplicationSummary(
        entity.applicationId,
        entity.userId,
        entity.applicantName,
        entity.phone,
        entity.stationId,
        entity.statement,
        entity.status,
        entity.invitationCodeVerified,
        entity.reviewedBy,
        entity.reviewReason,
        entity.reviewedAt,
        entity.version,
        entity.createdAt,
        entity.updatedAt);
  }
}
