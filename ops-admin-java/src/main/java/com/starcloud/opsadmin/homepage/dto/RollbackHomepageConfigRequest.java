package com.starcloud.opsadmin.homepage.dto;

import jakarta.validation.constraints.NotBlank;

public class RollbackHomepageConfigRequest {

  @NotBlank
  private String versionId;

  private String reason;

  public String getVersionId() {
    return versionId;
  }

  public void setVersionId(String versionId) {
    this.versionId = versionId;
  }

  public String getReason() {
    return reason;
  }

  public void setReason(String reason) {
    this.reason = reason;
  }
}
