package com.cloudwing.server.agent.messaging;

import com.cloudwing.server.agent.service.AgentService;
import com.cloudwing.server.common.Json;
import com.cloudwing.server.common.exception.BusinessException;
import com.cloudwing.server.mission.service.MissionService;
import jakarta.annotation.PreDestroy;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import org.eclipse.paho.mqttv5.client.*;
import org.eclipse.paho.mqttv5.client.persist.MemoryPersistence;
import org.eclipse.paho.mqttv5.common.*;
import org.eclipse.paho.mqttv5.common.packet.MqttProperties;
import org.slf4j.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "cloudwing.mqtt-enabled", havingValue = "true")
public class MqttGateway {
  private static final Logger LOG = LoggerFactory.getLogger(MqttGateway.class);
  private final AgentService inbound;
  private final MissionService missions;
  private final String uri;
  private final String clientId;
  private final List<String> topics = new ArrayList<>();
  private final AtomicBoolean stop = new AtomicBoolean();
  private final BlockingQueue<Runnable> queue = new ArrayBlockingQueue<>(128);
  private final ExecutorService receiver =
      Executors.newSingleThreadExecutor(r -> new Thread(r, "cloudwing-mqtt-inbound"));
  private Thread worker;
  private volatile MqttAsyncClient client;
  private volatile boolean recycle;

  public MqttGateway(
      AgentService inbound,
      MissionService missions,
      @Value("${cloudwing.mqtt-uri}") String uri,
      @Value("${cloudwing.mqtt-client-id}") String clientId,
      @Value("${cloudwing.mqtt-local-development}") boolean local)
      throws java.io.IOException {
    this.inbound = inbound;
    this.missions = missions;
    this.uri = uri;
    this.clientId = clientId;
    var parsed = java.net.URI.create(uri);
    if (!local
        || !Set.of("127.0.0.1", "::1").contains(parsed.getHost())
        || !"tcp".equals(parsed.getScheme()))
      throw new IllegalArgumentException(
          "This simulation release requires explicit loopback MQTT development mode; production TLS/ACL not configured");
    try (var in = getClass().getResourceAsStream("/contracts/mqtt.json")) {
      for (var t : Json.MAPPER.readTree(in).path("topics")) {
        if (t.path("direction").asText().equals("AGENT_TO_SERVER")
            && !t.path("name").asText().endsWith("/vision"))
          topics.add(t.path("name").asText().replaceAll("\\{[^}]+}", "+"));
      }
    }
  }

  @EventListener(ApplicationReadyEvent.class)
  public void start() {
    missions.recover();
    receiver.submit(
        () -> {
          while (!stop.get()) {
            try {
              var task = queue.poll(200, TimeUnit.MILLISECONDS);
              if (task != null) task.run();
            } catch (InterruptedException e) {
              Thread.currentThread().interrupt();
              return;
            }
          }
        });
    worker = new Thread(this::loop, "cloudwing-mqtt-network-outbox");
    worker.start();
  }

  private void loop() {
    while (!stop.get()) {
      try {
        var session = new MqttAsyncClient(uri, clientId, new MemoryPersistence());
        client = session;
        recycle = false;
        session.setManualAcks(true);
        session.setCallback(
            new MqttCallback() {
              @Override
              public void disconnected(MqttDisconnectResponse response) {
                recycle = true;
              }

              @Override
              public void mqttErrorOccurred(MqttException e) {
                recycle = true;
              }

              @Override
              public void deliveryComplete(IMqttToken t) {}

              @Override
              public void connectComplete(boolean reconnect, String server) {}

              @Override
              public void authPacketArrived(int reason, MqttProperties properties) {}

              @Override
              public void messageArrived(String topic, MqttMessage message) {
                if (message.getPayload().length == 0) {
                  acknowledge(session, message);
                  return;
                }
                if (message.getPayload().length > 131072) {
                  acknowledge(session, message);
                  return;
                }
                byte[] payload = message.getPayload().clone();
                if (!queue.offer(
                    () -> {
                      try {
                        inbound.receive(
                            topic,
                            new String(payload, StandardCharsets.UTF_8),
                            message.isRetained(),
                            message.getQos());
                        acknowledge(session, message);
                      } catch (BusinessException | IllegalArgumentException e) {
                        // Invalid envelopes are poison messages; business DB failures are NOT
                        // acknowledged.
                        LOG.warn(
                            "Rejected MQTT message: {}",
                            e instanceof BusinessException b ? b.code : "INVALID_JSON");
                        acknowledge(session, message);
                      } catch (Exception e) {
                        LOG.error("MQTT transaction failed; retaining broker delivery", e);
                        recycle = true;
                      }
                    })) recycle = true;
              }
            });
        var options = new MqttConnectionOptions();
        options.setCleanStart(false);
        options.setSessionExpiryInterval(3600L);
        options.setConnectionTimeout(5);
        options.setKeepAliveInterval(20);
        options.setAutomaticReconnect(false);
        options.setReceiveMaximum(64);
        options.setMaximumPacketSize(135168L);
        String username = System.getenv("CLOUDWING_MQTT_USERNAME"),
            password = System.getenv("CLOUDWING_MQTT_PASSWORD");
        if (username != null) {
          options.setUserName(username);
          options.setPassword(Objects.requireNonNull(password).getBytes(StandardCharsets.UTF_8));
        }
        session.connect(options).waitForCompletion(6000);
        var subscription =
            session.subscribe(
                topics.toArray(String[]::new), topics.stream().mapToInt(t -> 1).toArray());
        subscription.waitForCompletion(6000);
        if (Arrays.stream(subscription.getReasonCodes()).anyMatch(code -> code != 1))
          throw new IllegalStateException("MQTT subscription denied or downgraded");
        LOG.info("REAL_MQTT5_SIMULATION_READY client_id={}", clientId);
        while (!stop.get() && session.isConnected() && !recycle) {
          var envelope = missions.claimForPublish();
          if (envelope == null) {
            Thread.sleep(150);
            continue;
          }
          try {
            var published =
                session.publish(
                    "cloudwing/agents/" + envelope.agentId() + "/commands",
                    Json.write(envelope).getBytes(StandardCharsets.UTF_8),
                    1,
                    false);
            published.waitForCompletion(5000);
            if (Arrays.stream(published.getReasonCodes()).anyMatch(code -> code >= 128))
              throw new IllegalStateException("MQTT PUBACK rejected");
            missions.published(envelope.messageId());
          } catch (Exception e) {
            missions.publishUnknown(envelope.messageId());
            recycle = true;
          }
        }
      } catch (Exception e) {
        if (!stop.get()) LOG.warn("MQTT connection unavailable: {}", e.getClass().getSimpleName());
      } finally {
        try {
          if (client != null) {
            client.disconnectForcibly(100, 100, false);
            client.close(true);
          }
        } catch (Exception ignored) {
          LOG.debug("MQTT session already closed");
        }
      }
      if (!stop.get())
        try {
          Thread.sleep(1000);
        } catch (InterruptedException e) {
          Thread.currentThread().interrupt();
          return;
        }
    }
  }

  private void acknowledge(MqttAsyncClient session, MqttMessage message) {
    if (message.getQos() == 0) return;
    try {
      session.messageArrivedComplete(message.getId(), message.getQos());
    } catch (MqttException e) {
      recycle = true;
    }
  }

  @PreDestroy
  public void close() throws InterruptedException {
    stop.set(true);
    if (worker != null) worker.join(15000);
    receiver.shutdown();
    receiver.awaitTermination(10, TimeUnit.SECONDS);
  }
}
