package com.starcloud.opsadmin.serviceorder.model;

public class ServiceCustomerInfo {

  private String name;
  private String phone;
  private String company;
  private String wechatNo;

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = blankToNull(name);
  }

  public String getPhone() {
    return phone;
  }

  public void setPhone(String phone) {
    this.phone = blankToNull(phone);
  }

  public String getCompany() {
    return company;
  }

  public void setCompany(String company) {
    this.company = blankToNull(company);
  }

  public String getWechatNo() {
    return wechatNo;
  }

  public void setWechatNo(String wechatNo) {
    this.wechatNo = blankToNull(wechatNo);
  }

  private String blankToNull(String value) {
    if (value == null) {
      return null;
    }
    String trimmed = value.trim();
    return trimmed.isEmpty() ? null : trimmed;
  }
}
