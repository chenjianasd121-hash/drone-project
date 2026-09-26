package com.cloudwing.server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CloudWingApplication {
  public static void main(String[] args) {
    SpringApplication.run(CloudWingApplication.class, args);
  }
}
