package com.starcloud.opsadmin;

import com.starcloud.opsadmin.config.AdminWebProperties;
import com.starcloud.opsadmin.config.CorsProperties;
import com.starcloud.opsadmin.homepage.HomepageConfigStorageProperties;
import com.starcloud.opsadmin.serviceorder.ServiceOrderStorageProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties({
    HomepageConfigStorageProperties.class,
    ServiceOrderStorageProperties.class,
    AdminWebProperties.class,
    CorsProperties.class
})
public class OpsAdminJavaApplication {

  public static void main(String[] args) {
    SpringApplication.run(OpsAdminJavaApplication.class, args);
  }
}
