package com.cloudwing.server.contract;

import static org.assertj.core.api.Assertions.*;

import com.cloudwing.server.common.Json;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.core.type.filter.AnnotationTypeFilter;
import org.springframework.web.bind.annotation.*;

class HttpSurfaceTest {
  @Test
  void implementedSurfaceMatchesSourceManifestAndGeneratedInterfaces() throws Exception {
    var scanner = new ClassPathScanningCandidateComponentProvider(false);
    scanner.addIncludeFilter(new AnnotationTypeFilter(RestController.class));
    Set<String> actual = new HashSet<>();
    for (var definition : scanner.findCandidateComponents("com.cloudwing.server")) {
      var controller = Class.forName(definition.getBeanClassName());
      for (var api : controller.getInterfaces()) {
        assertThat(api.getPackageName()).isEqualTo("com.cloudwing.server.generated.api");
        for (var method : api.getDeclaredMethods()) {
          var mapping = AnnotatedElementUtils.findMergedAnnotation(method, RequestMapping.class);
          assertThat(mapping).isNotNull();
          assertThat(actual.add(method.getName())).as(method.toString()).isTrue();
        }
      }
    }
    try (var input = getClass().getResourceAsStream("/contracts/api.json")) {
      var source = Json.MAPPER.readTree(input);
      Set<String> expected = new HashSet<>();
      source
          .path("x-backend-implementation")
          .path("implemented_operations")
          .forEach(n -> expected.add(n.asText()));
      assertThat(actual).containsExactlyInAnyOrderElementsOf(expected);
    }
  }
}
