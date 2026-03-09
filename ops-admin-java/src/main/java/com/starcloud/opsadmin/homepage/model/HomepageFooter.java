package com.starcloud.opsadmin.homepage.model;

import java.util.ArrayList;
import java.util.List;

public class HomepageFooter {

  private String brandName;
  private String brandDesc;
  private List<HomepageFooterGroup> groups = new ArrayList<>();
  private String copyright;

  public String getBrandName() {
    return brandName;
  }

  public void setBrandName(String brandName) {
    this.brandName = brandName;
  }

  public String getBrandDesc() {
    return brandDesc;
  }

  public void setBrandDesc(String brandDesc) {
    this.brandDesc = brandDesc;
  }

  public List<HomepageFooterGroup> getGroups() {
    return groups;
  }

  public void setGroups(List<HomepageFooterGroup> groups) {
    this.groups = groups;
  }

  public String getCopyright() {
    return copyright;
  }

  public void setCopyright(String copyright) {
    this.copyright = copyright;
  }
}
