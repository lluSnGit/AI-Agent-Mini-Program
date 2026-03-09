package com.starcloud.opsadmin.homepage;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.starcloud.opsadmin.homepage.model.HomepageConfig;
import com.starcloud.opsadmin.homepage.model.HomepageConfigVersionRecord;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class HomepageConfigService {

  private final HomepageConfigFileStore fileStore;
  private final HomepageConfigValidator validator;
  private final ObjectMapper objectMapper;

  public HomepageConfigService(
      HomepageConfigFileStore fileStore,
      HomepageConfigValidator validator,
      ObjectMapper objectMapper
  ) {
    this.fileStore = fileStore;
    this.validator = validator;
    this.objectMapper = objectMapper;
  }

  public void ensureInitialized() {
    if (fileStore.hasCurrentVersion()) {
      return;
    }

    publish(DefaultHomepageConfigFactory.create(), null, "system-initial-seed");
  }

  public Map<String, Object> getCurrentConfig() {
    HomepageConfigVersionRecord record = getCurrentRecordOrThrow();
    return Map.of(
        "versionId", record.getVersionId(),
        "configHash", record.getConfigHash(),
        "schemaVersion", record.getSchemaVersion(),
        "config", record.getConfig(),
        "publishedAt", record.getCreatedAt()
    );
  }

  public Map<String, Object> getPublicConfig() {
    HomepageConfigVersionRecord record = getCurrentRecordOrThrow();
    return Map.of(
        "etag", "W/\"" + record.getConfigHash() + "\"",
        "schemaVersion", record.getSchemaVersion(),
        "versionId", record.getVersionId(),
        "publishedAt", record.getCreatedAt(),
        "config", record.getConfig()
    );
  }

  public Map<String, Object> publish(HomepageConfig rawConfig, String actorId, String publishNote) {
    String versionId = UUID.randomUUID().toString();
    HomepageConfig normalized = validator.normalizeForPublish(rawConfig, versionId);
    String now = Instant.now().toString();

    HomepageConfigVersionRecord record = new HomepageConfigVersionRecord();
    record.setVersionId(versionId);
    record.setSchemaVersion(normalized.getSchemaVersion());
    record.setConfigHash(hashConfig(normalized));
    record.setPublishNote(publishNote);
    record.setPublishedBy(actorId);
    record.setCreatedAt(now);
    record.setConfig(normalized);

    fileStore.saveVersionRecord(record);
    fileStore.setCurrentVersion(versionId);

    return Map.of(
        "versionId", record.getVersionId(),
        "configHash", record.getConfigHash(),
        "schemaVersion", record.getSchemaVersion(),
        "config", record.getConfig(),
        "publishedAt", record.getCreatedAt()
    );
  }

  public List<Map<String, Object>> listVersions(int limit) {
    int safeLimit = Math.max(1, Math.min(limit, 100));
    String currentVersionId = getCurrentRecordOrThrow().getVersionId();

    return fileStore.loadAllVersionRecords().stream()
        .limit(safeLimit)
        .map(item -> Map.<String, Object>of(
            "versionId", item.getVersionId(),
            "schemaVersion", item.getSchemaVersion(),
            "configHash", item.getConfigHash(),
            "publishNote", item.getPublishNote() == null ? "" : item.getPublishNote(),
            "publishedBy", item.getPublishedBy() == null ? "" : item.getPublishedBy(),
            "createdAt", item.getCreatedAt(),
            "isCurrent", currentVersionId.equals(item.getVersionId())
        ))
        .toList();
  }

  public Map<String, Object> rollback(String versionId, String actorId, String reason) {
    HomepageConfigVersionRecord record = fileStore.loadVersionRecord(versionId);
    if (record == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "homepage config version not found");
    }

    fileStore.setCurrentVersion(versionId);

    return Map.of(
        "versionId", record.getVersionId(),
        "configHash", record.getConfigHash(),
        "schemaVersion", record.getSchemaVersion(),
        "config", record.getConfig(),
        "publishedAt", record.getCreatedAt(),
        "rollbackReason", reason == null ? "" : reason,
        "rolledBackBy", actorId == null ? "" : actorId
    );
  }

  private HomepageConfigVersionRecord getCurrentRecordOrThrow() {
    HomepageConfigVersionRecord record = fileStore.loadCurrentVersionRecord();
    if (record == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "homepage config not found");
    }
    return record;
  }

  private String hashConfig(HomepageConfig config) {
    try {
      byte[] jsonBytes = objectMapper.writeValueAsBytes(config);
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      byte[] hash = digest.digest(jsonBytes);
      return toHex(hash);
    } catch (JsonProcessingException exception) {
      throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "failed to serialize config", exception);
    } catch (NoSuchAlgorithmException exception) {
      throw new IllegalStateException("SHA-256 not supported", exception);
    }
  }

  private String toHex(byte[] value) {
    StringBuilder builder = new StringBuilder(value.length * 2);
    for (byte item : value) {
      builder.append(String.format("%02x", item));
    }
    return builder.toString();
  }
}
