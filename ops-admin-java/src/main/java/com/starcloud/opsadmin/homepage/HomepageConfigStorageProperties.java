package com.starcloud.opsadmin.homepage;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.homepage-config")
public class HomepageConfigStorageProperties {

  private String storageDir = "./data/homepage-config";

  public String getStorageDir() {
    return storageDir;
  }

  public void setStorageDir(String storageDir) {
    this.storageDir = storageDir;
  }
}
