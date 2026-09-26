package com.cloudwing.server.order.service;

import com.cloudwing.server.generated.model.*;

public interface OrderService {
  OrderSummary create(String key, OrderCreateRequest body);

  OrderPage list(long page, long size, String sort, String direction, OrderStatus status);

  OrderPage search(
      long page,
      long size,
      String sort,
      String direction,
      OrderStatus status,
      String keyword,
      java.time.Instant from,
      java.time.Instant to);

  OrderSummary get(String id);

  OrderDetail detail(String id);

  OrderSummary confirm(String id, String key, OrderActionRequest body);

  OrderSummary assign(String id, long expected, String missionId);

  OrderSummary cancelReserved(String id, OrderActionRequest body);

  void executionFact(String id, String missionId, MissionStatus state);
}
