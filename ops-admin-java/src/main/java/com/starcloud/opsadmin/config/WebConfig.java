package com.starcloud.opsadmin.config;

import java.nio.file.Path;
import java.nio.file.Paths;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

  private final CorsProperties corsProperties;
  private final AdminWebProperties adminWebProperties;

  public WebConfig(CorsProperties corsProperties, AdminWebProperties adminWebProperties) {
    this.corsProperties = corsProperties;
    this.adminWebProperties = adminWebProperties;
  }

  @Override
  public void addCorsMappings(CorsRegistry registry) {
    if (corsProperties.getAllowedOrigins().isEmpty()) {
      return;
    }

    registry.addMapping("/v1/**")
        .allowedOrigins(corsProperties.getAllowedOrigins().toArray(String[]::new))
        .allowedMethods("GET", "POST", "PUT", "OPTIONS")
        .allowedHeaders("*");
  }

  @Override
  public void addResourceHandlers(ResourceHandlerRegistry registry) {
    Path distPath = Paths.get(adminWebProperties.getDistPath()).toAbsolutePath().normalize();
    String location = distPath.toUri().toString();
    registry.addResourceHandler("/ops-admin/**")
        .addResourceLocations(location.endsWith("/") ? location : location + "/");
  }

  @Override
  public void addViewControllers(ViewControllerRegistry registry) {
    registry.addRedirectViewController("/ops-admin", "/ops-admin/");
  }
}
