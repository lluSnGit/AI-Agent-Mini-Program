package com.starcloud.opsadmin.homepage.model;

import java.util.ArrayList;
import java.util.List;

public class HomepageFooterGroup {

  private String title;
  private List<HomepageFooterGroupItem> items = new ArrayList<>();

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public List<HomepageFooterGroupItem> getItems() {
    return items;
  }

  public void setItems(List<HomepageFooterGroupItem> items) {
    this.items = items;
  }
}
