package com.starcloud.opsadmin.homepage.model;

import java.util.ArrayList;
import java.util.List;

public class HomepageConfig {

  private String schemaVersion;
  private String configVersion;
  private String updatedAt;
  private HomepageTheme theme = new HomepageTheme();
  private HomepageHeader header = new HomepageHeader();
  private List<HomepageCard> cards = new ArrayList<>();
  private ServiceButton serviceButton = new ServiceButton();
  private HomepageFooter footer = new HomepageFooter();
  private HomepageShare share = new HomepageShare();

  public String getSchemaVersion() {
    return schemaVersion;
  }

  public void setSchemaVersion(String schemaVersion) {
    this.schemaVersion = schemaVersion;
  }

  public String getConfigVersion() {
    return configVersion;
  }

  public void setConfigVersion(String configVersion) {
    this.configVersion = configVersion;
  }

  public String getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(String updatedAt) {
    this.updatedAt = updatedAt;
  }

  public HomepageTheme getTheme() {
    return theme;
  }

  public void setTheme(HomepageTheme theme) {
    this.theme = theme;
  }

  public HomepageHeader getHeader() {
    return header;
  }

  public void setHeader(HomepageHeader header) {
    this.header = header;
  }

  public List<HomepageCard> getCards() {
    return cards;
  }

  public void setCards(List<HomepageCard> cards) {
    this.cards = cards;
  }

  public ServiceButton getServiceButton() {
    return serviceButton;
  }

  public void setServiceButton(ServiceButton serviceButton) {
    this.serviceButton = serviceButton;
  }

  public HomepageFooter getFooter() {
    return footer;
  }

  public void setFooter(HomepageFooter footer) {
    this.footer = footer;
  }

  public HomepageShare getShare() {
    return share;
  }

  public void setShare(HomepageShare share) {
    this.share = share;
  }
}
