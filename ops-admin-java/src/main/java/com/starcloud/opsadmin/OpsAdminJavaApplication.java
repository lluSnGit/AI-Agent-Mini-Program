package com.starcloud.opsadmin;

import com.starcloud.opsadmin.config.AdminWebProperties;
import com.starcloud.opsadmin.config.CorsProperties;
import com.starcloud.opsadmin.homepage.HomepageConfigStorageProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties({
    HomepageConfigStorageProperties.class,
    AdminWebProperties.class,
    CorsProperties.class
})
public class OpsAdminJavaApplication {

  public static void main(String[] args) {
    SpringApplication.run(OpsAdminJavaApplication.class, args);
  }
}
