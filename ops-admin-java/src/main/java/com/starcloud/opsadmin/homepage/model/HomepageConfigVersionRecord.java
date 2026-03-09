package com.starcloud.opsadmin.homepage.model;

public class HomepageConfigVersionRecord {

  private String versionId;
  private String schemaVersion;
  private String configHash;
  private String publishNote;
  private String publishedBy;
  private String createdAt;
  private HomepageConfig config;

  public String getVersionId() {
    return versionId;
  }

  public void setVersionId(String versionId) {
    this.versionId = versionId;
  }

  public String getSchemaVersion() {
    return schemaVersion;
  }

  public void setSchemaVersion(String schemaVersion) {
    this.schemaVersion = schemaVersion;
  }

  public String getConfigHash() {
    return configHash;
  }

  public void setConfigHash(String configHash) {
    this.configHash = configHash;
  }

  public String getPublishNote() {
    return publishNote;
  }

  public void setPublishNote(String publishNote) {
    this.publishNote = publishNote;
  }

  public String getPublishedBy() {
    return publishedBy;
  }

  public void setPublishedBy(String publishedBy) {
    this.publishedBy = publishedBy;
  }

  public String getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(String createdAt) {
    this.createdAt = createdAt;
  }

  public HomepageConfig getConfig() {
    return config;
  }

  public void setConfig(HomepageConfig config) {
    this.config = config;
  }
}
