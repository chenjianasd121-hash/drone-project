package com.cloudwing.server.exception.controller;

import com.cloudwing.server.exception.service.ExceptionService;
import com.cloudwing.server.generated.api.ExceptionsApi;
import com.cloudwing.server.generated.model.*;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ExceptionController implements ExceptionsApi {
  private final ExceptionService service;

  @Override
  public ResponseEntity<ExceptionPage> listExceptions(
      Long p, Long s, String status, String severity, String type, String keyword) {
    return ResponseEntity.ok(service.list(p, s, status, severity, type, keyword));
  }

  @Override
  public ResponseEntity<ExceptionStats> getExceptionStats() {
    return ResponseEntity.ok(service.stats());
  }

  @Override
  public ResponseEntity<List<ExceptionDisposition>> listExceptionActivity(Long limit) {
    return ResponseEntity.ok(service.activity(limit));
  }

  @Override
  public ResponseEntity<ExceptionDetail> getException(String id) {
    return ResponseEntity.ok(service.detail(id));
  }

  @Override
  public ResponseEntity<ExceptionDraft> saveExceptionDraft(
      String id, String key, ExceptionDraftRequest body) {
    return ResponseEntity.ok(service.draft(id, key, body));
  }

  @Override
  public ResponseEntity<ExceptionDisposition> recordExceptionDisposition(
      String id, String key, ExceptionDispositionRequest body) {
    return ResponseEntity.status(201).body(service.record(id, key, body));
  }

  @Override
  public ResponseEntity<ExceptionAbortResult> abortExceptionMission(
      String id, String key, ExceptionAbortRequest body) {
    return ResponseEntity.accepted().body(service.abort(id, key, body));
  }
}
