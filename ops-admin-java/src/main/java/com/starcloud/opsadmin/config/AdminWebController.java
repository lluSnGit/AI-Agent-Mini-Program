package com.starcloud.opsadmin.config;

import java.nio.file.Path;
import java.nio.file.Paths;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AdminWebController {

  private final AdminWebProperties adminWebProperties;

  public AdminWebController(AdminWebProperties adminWebProperties) {
    this.adminWebProperties = adminWebProperties;
  }

  @GetMapping("/ops-admin/")
  public ResponseEntity<Resource> index() {
    Path indexPath = Paths.get(adminWebProperties.getDistPath()).toAbsolutePath().normalize().resolve("index.html");
    Resource resource = new FileSystemResource(indexPath);
    return ResponseEntity.ok()
        .contentType(MediaType.TEXT_HTML)
        .body(resource);
  }
}
