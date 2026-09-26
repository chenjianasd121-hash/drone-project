package com.cloudwing.server.security;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.core.env.Profiles;

class LocalAuthenticationConfigTest {
  private final ApplicationContextRunner runner =
      new ApplicationContextRunner().withInitializer(new ConfigDataApplicationContextInitializer());

  @Test
  void manualStartDefaultsToLocalFixedSmsCode() {
    runner.run(
        context -> {
          assertThat(context.getEnvironment().acceptsProfiles(Profiles.of("local"))).isTrue();
          assertThat(
                  context
                      .getEnvironment()
                      .getProperty("cloudwing.development-sms-code-enabled", Boolean.class))
              .isTrue();
        });
  }

  @Test
  void explicitlySelectedNonLocalProfileDoesNotEnableFixedSms() {
    runner
        .withPropertyValues("spring.profiles.active=production")
        .run(
            context ->
                assertThat(
                        context
                            .getEnvironment()
                            .getProperty("cloudwing.development-sms-code-enabled", Boolean.class))
                    .isFalse());
  }

  @Test
  void localFixedSmsCanStillBeExplicitlyDisabled() {
    runner
        .withPropertyValues("CLOUDWING_DEVELOPMENT_SMS_CODE_ENABLED=false")
        .run(
            context ->
                assertThat(
                        context
                            .getEnvironment()
                            .getProperty("cloudwing.development-sms-code-enabled", Boolean.class))
                    .isFalse());
  }
}
