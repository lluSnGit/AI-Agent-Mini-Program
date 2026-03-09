package com.starcloud.opsadmin.homepage;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.starcloud.opsadmin.homepage.model.HomepageConfigVersionRecord;
import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class HomepageConfigFileStore {

  private final HomepageConfigStorageProperties properties;
  private final ObjectMapper objectMapper;

  private Path rootDir;
  private Path versionsDir;
  private Path currentVersionFile;

  public HomepageConfigFileStore(HomepageConfigStorageProperties properties, ObjectMapper objectMapper) {
    this.properties = properties;
    this.objectMapper = objectMapper;
  }

  @PostConstruct
  void init() {
    rootDir = Paths.get(properties.getStorageDir()).toAbsolutePath().normalize();
    versionsDir = rootDir.resolve("versions");
    currentVersionFile = rootDir.resolve("current-version.txt");

    try {
      Files.createDirectories(versionsDir);
    } catch (IOException exception) {
      throw new UncheckedIOException("Failed to initialize homepage config storage", exception);
    }
  }

  public boolean hasCurrentVersion() {
    return Files.exists(currentVersionFile);
  }

  public void saveVersionRecord(HomepageConfigVersionRecord record) {
    try {
      objectMapper.writerWithDefaultPrettyPrinter().writeValue(versionFile(record.getVersionId()).toFile(), record);
    } catch (IOException exception) {
      throw new UncheckedIOException("Failed to save homepage config version", exception);
    }
  }

  public void setCurrentVersion(String versionId) {
    try {
      Files.writeString(currentVersionFile, versionId);
    } catch (IOException exception) {
      throw new UncheckedIOException("Failed to update current homepage config version", exception);
    }
  }

  public HomepageConfigVersionRecord loadCurrentVersionRecord() {
    if (!hasCurrentVersion()) {
      return null;
    }

    try {
      String versionId = Files.readString(currentVersionFile).trim();
      return loadVersionRecord(versionId);
    } catch (IOException exception) {
      throw new UncheckedIOException("Failed to read current homepage config version", exception);
    }
  }

  public HomepageConfigVersionRecord loadVersionRecord(String versionId) {
    Path versionFile = versionFile(versionId);
    if (!Files.exists(versionFile)) {
      return null;
    }

    try {
      return objectMapper.readValue(versionFile.toFile(), HomepageConfigVersionRecord.class);
    } catch (IOException exception) {
      throw new UncheckedIOException("Failed to read homepage config version", exception);
    }
  }

  public List<HomepageConfigVersionRecord> loadAllVersionRecords() {
    try {
      return Files.list(versionsDir)
          .filter(path -> path.getFileName().toString().endsWith(".json"))
          .map(this::readVersionRecord)
          .sorted(Comparator.comparing(HomepageConfigVersionRecord::getCreatedAt).reversed())
          .toList();
    } catch (IOException exception) {
      throw new UncheckedIOException("Failed to list homepage config versions", exception);
    }
  }

  private HomepageConfigVersionRecord readVersionRecord(Path path) {
    try {
      return objectMapper.readValue(path.toFile(), HomepageConfigVersionRecord.class);
    } catch (IOException exception) {
      throw new UncheckedIOException("Failed to read homepage config version file: " + path, exception);
    }
  }

  private Path versionFile(String versionId) {
    return versionsDir.resolve(versionId + ".json");
  }
}
