package com.starcloud.opsadmin.homepage;

import java.util.Map;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/public/config/homepage")
public class HomepagePublicController {

  private final HomepageConfigService homepageConfigService;

  public HomepagePublicController(HomepageConfigService homepageConfigService) {
    this.homepageConfigService = homepageConfigService;
  }

  @GetMapping
  public ResponseEntity<Map<String, Object>> getConfig(
      @RequestHeader(name = "If-None-Match", required = false) String ifNoneMatch
  ) {
    Map<String, Object> payload = homepageConfigService.getPublicConfig();
    String etag = String.valueOf(payload.get("etag"));

    if (etag.equals(ifNoneMatch)) {
      return ResponseEntity.status(HttpStatus.NOT_MODIFIED)
          .header(HttpHeaders.ETAG, etag)
          .build();
    }

    return ResponseEntity.ok()
        .header(HttpHeaders.ETAG, etag)
        .header(HttpHeaders.CACHE_CONTROL, "no-cache")
        .body(Map.of(
            "schemaVersion", payload.get("schemaVersion"),
            "versionId", payload.get("versionId"),
            "publishedAt", payload.get("publishedAt"),
            "config", payload.get("config")
        ));
  }
}
