package com.cloudwing.server.security;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.cloudwing.server.common.exception.BusinessException;
import java.io.ByteArrayInputStream;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.util.Base64;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

class CaptchaServiceTest {
  final Clock clock = mock(Clock.class);
  final SecureRandom random = mock(SecureRandom.class);
  final Instant now = Instant.parse("2026-09-09T00:00:00Z");
  final CaptchaService service = new CaptchaService(clock, random);

  CaptchaServiceTest() {
    when(clock.instant()).thenReturn(now);
  }

  @Test
  void rendersPngAndConsumesEachAnswerOnce() throws Exception {
    var c = service.create(null);
    var png =
        ImageIO.read(
            new ByteArrayInputStream(Base64.getDecoder().decode(c.imageDataUrl().split(",")[1])));
    assertThat(png.getWidth()).isEqualTo(160);
    assertThat(png.getHeight()).isEqualTo(56);
    assertThat(c.expiresAt()).isEqualTo(now.plusSeconds(120));
    service.verify(c.captchaId(), "2222");
    assertThatThrownBy(() -> service.verify(c.captchaId(), "2222"))
        .isInstanceOf(BusinessException.class);
  }

  @Test
  void wrongAnswerAndRefreshInvalidatePreviousChallenge() {
    var a = service.create(null);
    assertThatThrownBy(() -> service.verify(a.captchaId(), "WRNG"))
        .isInstanceOf(BusinessException.class);
    assertThatThrownBy(() -> service.verify(a.captchaId(), "2222"))
        .isInstanceOf(BusinessException.class);
    var b = service.create(null);
    var c = service.create(b.captchaId());
    assertThat(c.captchaId()).isNotEqualTo(b.captchaId());
    assertThatThrownBy(() -> service.verify(b.captchaId(), "2222"))
        .isInstanceOf(BusinessException.class);
    service.verify(c.captchaId(), "2222");
  }

  @Test
  void expiresAndBoundsRequests() {
    var c = service.create(null);
    when(clock.instant()).thenReturn(now.plusSeconds(120));
    assertThatThrownBy(() -> service.verify(c.captchaId(), "2222"))
        .isInstanceOf(BusinessException.class);
    for (int i = 0; i < 180; i++) service.create(null);
    assertThatThrownBy(() -> service.create(null))
        .isInstanceOfSatisfying(BusinessException.class, e -> assertThat(e.status).isEqualTo(429));
    when(clock.instant()).thenReturn(now.plusSeconds(181));
    assertThat(service.create(null).captchaId()).isNotBlank();
  }
}
