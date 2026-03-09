package com.starcloud.opsadmin.homepage;

import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

@Component
public class HomepageInitializer {

  private final HomepageConfigService homepageConfigService;

  public HomepageInitializer(HomepageConfigService homepageConfigService) {
    this.homepageConfigService = homepageConfigService;
  }

  @PostConstruct
  void initialize() {
    homepageConfigService.ensureInitialized();
  }
}
