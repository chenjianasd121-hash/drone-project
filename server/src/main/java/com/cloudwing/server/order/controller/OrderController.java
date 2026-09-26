package com.cloudwing.server.order.controller;

import com.cloudwing.server.generated.api.OrdersApi;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.order.service.OrderService;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class OrderController implements OrdersApi {
  private final OrderService service;

  @Override
  public ResponseEntity<OrderSummary> createOrder(String key, OrderCreateRequest b) {
    var o = service.create(key, b);
    return ResponseEntity.created(URI.create("/api/v1/orders/" + o.orderId())).body(o);
  }

  @Override
  public ResponseEntity<OrderPage> listOrders(
      Long p,
      Long s,
      String sort,
      String dir,
      OrderStatus status,
      String keyword,
      java.time.Instant from,
      java.time.Instant to) {
    return ResponseEntity.ok(service.search(p, s, sort, dir, status, keyword, from, to));
  }

  @Override
  public ResponseEntity<OrderDetail> getOrder(String id) {
    return ResponseEntity.ok(service.detail(id));
  }

  @Override
  public ResponseEntity<OrderSummary> confirmOrder(String id, String key, OrderActionRequest b) {
    return ResponseEntity.ok(service.confirm(id, key, b));
  }
}
