package com.starcloud.opsadmin.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.admin-web")
public class AdminWebProperties {

  private String distPath = "../ops-admin-web/dist";

  public String getDistPath() {
    return distPath;
  }

  public void setDistPath(String distPath) {
    this.distPath = distPath;
  }
}
