package com.cloudwing.server.agent.service;

public interface AgentService {
  void receive(String topic, String json, boolean retained, int qos);
}
