package com.cloudwing.server.security;

import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.generated.model.CaptchaResponse;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.util.*;
import javax.imageio.ImageIO;
import org.springframework.stereotype.Service;

@Service
public class CaptchaService {
  private static final String ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  private final Map<String, Challenge> challenges = new HashMap<>();
  private final Deque<Instant> requests = new ArrayDeque<>();
  private final Clock clock;
  private final SecureRandom random;

  private record Challenge(String answer, Instant expiresAt) {}

  public CaptchaService() {
    this(Clock.systemUTC(), new SecureRandom());
  }

  CaptchaService(Clock clock, SecureRandom random) {
    this.clock = clock;
    this.random = random;
  }

  public synchronized CaptchaResponse create(String previousId) {
    Instant now = clock.instant();
    challenges.values().removeIf(c -> !c.expiresAt().isAfter(now));
    while (!requests.isEmpty() && !requests.peek().isAfter(now.minusSeconds(60))) requests.remove();
    if (requests.size() >= 180 || challenges.size() >= 1500)
      throw new BusinessException(429, "CAPTCHA_RATE_LIMITED");
    requests.add(now);
    if (previousId != null) challenges.remove(previousId);
    StringBuilder answer = new StringBuilder();
    for (int i = 0; i < 4; i++) answer.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
    String id = UUID.randomUUID().toString();
    Instant expires = now.plusSeconds(120);
    String image = render(answer.toString());
    challenges.put(id, new Challenge(answer.toString(), expires));
    return new CaptchaResponse(id, image, expires);
  }

  public synchronized void verify(String id, String answer) {
    Challenge challenge = id == null ? null : challenges.remove(id);
    if (challenge == null
        || !challenge.expiresAt().isAfter(clock.instant())
        || answer == null
        || !MessageDigest.isEqual(
            challenge.answer().getBytes(StandardCharsets.US_ASCII),
            answer.trim().toUpperCase(Locale.ROOT).getBytes(StandardCharsets.US_ASCII)))
      throw new BusinessException(400, "CAPTCHA_INVALID");
  }

  private String render(String answer) {
    BufferedImage image = new BufferedImage(160, 56, BufferedImage.TYPE_INT_RGB);
    Graphics2D g = image.createGraphics();
    try {
      g.setColor(new Color(245, 248, 249));
      g.fillRect(0, 0, 160, 56);
      g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
      for (int i = 0; i < 8; i++) {
        g.setColor(
            new Color(
                150 + random.nextInt(70), 150 + random.nextInt(70), 170 + random.nextInt(60)));
        g.drawLine(
            random.nextInt(160), random.nextInt(56), random.nextInt(160), random.nextInt(56));
      }
      g.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 34));
      for (int i = 0; i < 4; i++) {
        var transform = g.getTransform();
        int x = 15 + i * 35;
        g.rotate((random.nextDouble() - .5) * .24, x + 10, 28);
        g.setColor(
            new Color(25 + random.nextInt(70), 35 + random.nextInt(70), 45 + random.nextInt(70)));
        g.drawString(answer.substring(i, i + 1), x, 39 + random.nextInt(5));
        g.setTransform(transform);
      }
      ByteArrayOutputStream output = new ByteArrayOutputStream();
      ImageIO.write(image, "png", output);
      return "data:image/png;base64," + Base64.getEncoder().encodeToString(output.toByteArray());
    } catch (java.io.IOException e) {
      throw new IllegalStateException("Cannot render captcha", e);
    } finally {
      g.dispose();
    }
  }
}
