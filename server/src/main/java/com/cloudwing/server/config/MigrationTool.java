package com.cloudwing.server.config;

import org.flywaydb.core.Flyway;

public final class MigrationTool {
  private MigrationTool() {}

  public static void main(String[] args) {
    String url = System.getenv("CLOUDWING_DB_URL");
    if (url == null
        || !url.matches("jdbc:mysql://127\\.0\\.0\\.1:[0-9]+/cloudwing(?:_test_[a-z0-9_]+)?\\?.*"))
      throw new IllegalArgumentException("Migration is restricted to project loopback schemas");
    Flyway.configure()
        .dataSource(
            url, System.getenv("CLOUDWING_DB_USERNAME"), System.getenv("CLOUDWING_DB_PASSWORD"))
        .cleanDisabled(true)
        .baselineOnMigrate(false)
        .locations("classpath:db/migration")
        .load()
        .migrate();
  }
}
