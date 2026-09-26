package com.cloudwing.server.contract;

import static org.assertj.core.api.Assertions.*;

import com.cloudwing.server.common.*;
import com.cloudwing.server.generated.model.*;
import com.cloudwing.server.generated.state.StateMachines;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

class ContractTest {
  @Test
  void stateMachineRejectsJumpsAndTerminalRegression() {
    assertThat(StateMachines.allows("MissionStatus", "ASSIGNED", "PREPARING")).isTrue();
    assertThat(StateMachines.allows("MissionStatus", "ASSIGNED", "COMPLETED")).isFalse();
    assertThat(StateMachines.allows("OrderStatus", "CREATED", "DELIVERED")).isFalse();
    assertThat(StateMachines.reachable("CommandStatus", "CREATED", "RECEIVED")).isTrue();
    assertThat(StateMachines.reachable("CommandStatus", "RECEIVED", "SENT")).isFalse();
    assertThat(StateMachines.reachable("CommandStatus", "SUCCEEDED", "FAILED")).isFalse();
    assertThat(StateMachines.reachable("CommandStatus", "TIMED_OUT", "SUCCEEDED")).isFalse();
  }

  @Test
  void generatedModelsAreStrictSnakeCaseAndRequireVersions() {
    assertThatThrownBy(
            () ->
                Json.read(
                    "{\"order_id\":\"o\",\"drone_id\":\"d\",\"agent_id\":\"a\",\"user_id\":\"spoof\"}",
                    MissionCreateRequest.class))
        .isInstanceOf(IllegalArgumentException.class);
    try (var factory = Validation.buildDefaultValidatorFactory()) {
      var validator = factory.getValidator();
      assertThat(validator.validate(new MissionCreateRequest("o", "d", "a", null))).isNotEmpty();
      assertThat(validator.validate(new MissionActionRequest("start", -1L))).isNotEmpty();
    }
    var b = new MissionCreateRequest("o", "d", "a", 2L);
    assertThat(Json.write(b))
        .contains("expected_order_version")
        .doesNotContain("expectedOrderVersion");
    assertThatThrownBy(
            () ->
                Json.read(
                    "{\"reason\":\"start\",\"expected_version\":\"1\"}",
                    MissionActionRequest.class))
        .isInstanceOf(IllegalArgumentException.class);
    assertThatThrownBy(
            () ->
                Json.read(
                    "{\"reason\":\"start\",\"expected_version\":1.2}", MissionActionRequest.class))
        .isInstanceOf(IllegalArgumentException.class);
  }

  @Test
  void boundedPaginationAndVersionsFailClosed() {
    assertThatThrownBy(() -> Checks.offset(0, 20)).isInstanceOf(RuntimeException.class);
    assertThatThrownBy(() -> Checks.offset(1, 101)).isInstanceOf(RuntimeException.class);
    assertThatThrownBy(() -> Checks.version(2, 1)).isInstanceOf(RuntimeException.class);
    assertThat(Checks.pages(0, 20)).isZero();
    assertThat(Checks.pages(21, 20)).isEqualTo(2);
  }
}
