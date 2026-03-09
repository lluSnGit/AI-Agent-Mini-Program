package com.starcloud.opsadmin.homepage.dto;

import com.starcloud.opsadmin.homepage.model.HomepageConfig;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public class PublishHomepageConfigRequest {

  @Valid
  @NotNull
  private HomepageConfig config;

  private String publishNote;

  public HomepageConfig getConfig() {
    return config;
  }

  public void setConfig(HomepageConfig config) {
    this.config = config;
  }

  public String getPublishNote() {
    return publishNote;
  }

  public void setPublishNote(String publishNote) {
    this.publishNote = publishNote;
  }
}
