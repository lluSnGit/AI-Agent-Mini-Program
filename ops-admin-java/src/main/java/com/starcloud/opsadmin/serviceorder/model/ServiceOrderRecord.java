package com.starcloud.opsadmin.serviceorder.model;

public class ServiceOrderRecord {

  private String id;
  private String orderNo;
  private String source;
  private String productName;
  private double amount;
  private int amountFen;
  private String status;
  private long paidAt;
  private long updatedAt;
  private String cloudSyncStatus;
  private String customerOpenId;
  private ServiceCustomerInfo customer;
  private int qrOpenCount;
  private Long qrLastOpenedAt;
  private ServiceTodoRecord todo;

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getOrderNo() {
    return orderNo;
  }

  public void setOrderNo(String orderNo) {
    this.orderNo = orderNo;
  }

  public String getSource() {
    return source;
  }

  public void setSource(String source) {
    this.source = source;
  }

  public String getProductName() {
    return productName;
  }

  public void setProductName(String productName) {
    this.productName = productName;
  }

  public double getAmount() {
    return amount;
  }

  public void setAmount(double amount) {
    this.amount = amount;
  }

  public int getAmountFen() {
    return amountFen;
  }

  public void setAmountFen(int amountFen) {
    this.amountFen = amountFen;
  }

  public String getStatus() {
    return status;
  }

  public void setStatus(String status) {
    this.status = status;
  }

  public long getPaidAt() {
    return paidAt;
  }

  public void setPaidAt(long paidAt) {
    this.paidAt = paidAt;
  }

  public long getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(long updatedAt) {
    this.updatedAt = updatedAt;
  }

  public String getCloudSyncStatus() {
    return cloudSyncStatus;
  }

  public void setCloudSyncStatus(String cloudSyncStatus) {
    this.cloudSyncStatus = cloudSyncStatus;
  }

  public String getCustomerOpenId() {
    return customerOpenId;
  }

  public void setCustomerOpenId(String customerOpenId) {
    this.customerOpenId = customerOpenId;
  }

  public ServiceCustomerInfo getCustomer() {
    return customer;
  }

  public void setCustomer(ServiceCustomerInfo customer) {
    this.customer = customer;
  }

  public int getQrOpenCount() {
    return qrOpenCount;
  }

  public void setQrOpenCount(int qrOpenCount) {
    this.qrOpenCount = qrOpenCount;
  }

  public Long getQrLastOpenedAt() {
    return qrLastOpenedAt;
  }

  public void setQrLastOpenedAt(Long qrLastOpenedAt) {
    this.qrLastOpenedAt = qrLastOpenedAt;
  }

  public ServiceTodoRecord getTodo() {
    return todo;
  }

  public void setTodo(ServiceTodoRecord todo) {
    this.todo = todo;
  }
}
