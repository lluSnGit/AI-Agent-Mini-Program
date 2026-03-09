package com.starcloud.opsadmin.serviceorder;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.service-orders")
public class ServiceOrderStorageProperties {

  private String storageDir = "./data/service-orders";

  public String getStorageDir() {
    return storageDir;
  }

  public void setStorageDir(String storageDir) {
    this.storageDir = storageDir;
  }
}
