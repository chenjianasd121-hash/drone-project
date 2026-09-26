package com.cloudwing.server.architecture;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.*;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;
import static org.assertj.core.api.Assertions.*;

import com.tngtech.archunit.core.domain.*;
import com.tngtech.archunit.core.importer.*;
import java.util.*;
import org.junit.jupiter.api.Test;

class ArchitectureTest {
  private final JavaClasses classes =
      new ClassFileImporter()
          .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
          .importPackages("com.cloudwing.server");
  private static final Set<String> MODULES =
      Set.of("identity", "order", "mission", "device", "agent", "telemetry", "audit", "exception");

  @Test
  void controllersOnlyUseServiceInterfaces() {
    noClasses()
        .that()
        .resideInAPackage("..controller..")
        .should()
        .dependOnClassesThat()
        .resideInAnyPackage(
            "..mapper..", "..entity..", "..service.impl..", "org.eclipse.paho..", "java.sql..")
        .check(classes);
    noClasses()
        .that()
        .resideInAPackage("..mapper..")
        .should()
        .dependOnClassesThat()
        .resideInAnyPackage("..service..", "..controller..", "org.eclipse.paho..")
        .check(classes);
    noClasses()
        .that()
        .resideOutsideOfPackage("..service.impl..")
        .should()
        .dependOnClassesThat()
        .resideInAPackage("..service.impl..")
        .check(classes);
  }

  @Test
  void crossModuleAccessUsesServiceInterfaces() {
    for (JavaClass from : classes) {
      String a = module(from);
      if (a == null) continue;
      for (Dependency d : from.getDirectDependenciesFromSelf()) {
        JavaClass to = d.getTargetClass();
        String b = module(to);
        if (b != null && !a.equals(b)) {
          assertThat(to.getPackageName())
              .as(d.getDescription())
              .isEqualTo("com.cloudwing.server." + b + ".service");
          assertThat(to.isInterface()).as(d.getDescription()).isTrue();
        }
      }
    }
  }

  @Test
  void servicesHaveImplAndNoModuleCycles() {
    for (JavaClass c : classes) {
      if (c.isInterface() && c.getPackageName().endsWith(".service"))
        assertThat(
                classes.stream()
                    .anyMatch(
                        i ->
                            i.getName()
                                    .equals(
                                        c.getPackageName() + ".impl." + c.getSimpleName() + "Impl")
                                && i.isAssignableTo(c.getName())))
            .as(c.getName())
            .isTrue();
    }
    JavaClasses business =
        new ClassFileImporter()
            .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
            .importPackages(
                MODULES.stream().map(m -> "com.cloudwing.server." + m).toArray(String[]::new));
    slices().matching("com.cloudwing.server.(*)..").should().beFreeOfCycles().check(business);
  }

  @Test
  void controllersImplementGeneratedApisAndNoHandwrittenDtos() {
    for (JavaClass c : classes) {
      if (c.getPackageName().contains(".controller"))
        assertThat(c.getRawInterfaces())
            .anyMatch(i -> i.getPackageName().equals("com.cloudwing.server.generated.api"));
      if (c.getSimpleName().endsWith("Request")
          || c.getSimpleName().endsWith("Response")
          || c.getSimpleName().endsWith("Summary"))
        assertThat(c.getPackageName()).startsWith("com.cloudwing.server.generated.");
    }
  }

  private String module(JavaClass c) {
    String[] parts = c.getPackageName().split("\\.");
    return parts.length > 3 && MODULES.contains(parts[3]) ? parts[3] : null;
  }
}
