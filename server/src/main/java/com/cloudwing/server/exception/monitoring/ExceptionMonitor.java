package com.cloudwing.server.exception.monitoring;

import com.cloudwing.server.exception.service.ExceptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(
    name = "cloudwing.exception-detection-enabled",
    havingValue = "true",
    matchIfMissing = true)
public class ExceptionMonitor {
  private final ExceptionService service;

  @Scheduled(fixedDelayString = "${cloudwing.exception-scan-ms:5000}", initialDelay = 5000)
  public void refresh() {
    service.scan();
  }
}
