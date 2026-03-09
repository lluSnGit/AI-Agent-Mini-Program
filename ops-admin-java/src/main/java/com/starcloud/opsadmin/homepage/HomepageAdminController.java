package com.starcloud.opsadmin.homepage;

import com.starcloud.opsadmin.homepage.dto.PublishHomepageConfigRequest;
import com.starcloud.opsadmin.homepage.dto.RollbackHomepageConfigRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/v1/admin/config/homepage")
public class HomepageAdminController {

  private final HomepageConfigService homepageConfigService;

  public HomepageAdminController(HomepageConfigService homepageConfigService) {
    this.homepageConfigService = homepageConfigService;
  }

  @GetMapping("/current")
  public Map<String, Object> current() {
    return homepageConfigService.getCurrentConfig();
  }

  @GetMapping("/versions")
  public List<Map<String, Object>> versions(@RequestParam(defaultValue = "20") int limit) {
    return homepageConfigService.listVersions(limit);
  }

  @PutMapping("/publish")
  public Map<String, Object> publish(
      @Valid @RequestBody PublishHomepageConfigRequest request,
      @RequestHeader(name = "X-Admin-User", required = false) String actorId
  ) {
    return homepageConfigService.publish(request.getConfig(), actorId, request.getPublishNote());
  }

  @PostMapping("/rollback")
  public Map<String, Object> rollback(
      @Valid @RequestBody RollbackHomepageConfigRequest request,
      @RequestHeader(name = "X-Admin-User", required = false) String actorId
  ) {
    return homepageConfigService.rollback(request.getVersionId(), actorId, request.getReason());
  }
}
