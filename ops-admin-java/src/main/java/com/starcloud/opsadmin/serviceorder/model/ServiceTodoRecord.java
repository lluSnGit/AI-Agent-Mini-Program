package com.starcloud.opsadmin.serviceorder.model;

public class ServiceTodoRecord {

  private String id;
  private String orderId;
  private String orderNo;
  private String source;
  private String productName;
  private double amount;
  private String status;
  private String title;
  private String description;
  private long createdAt;
  private long updatedAt;
  private String customerOpenId;
  private ServiceCustomerInfo customer;
  private String assignedTo;
  private String processedNote;
  private Long processedAt;

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getOrderId() {
    return orderId;
  }

  public void setOrderId(String orderId) {
    this.orderId = orderId;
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

  public String getStatus() {
    return status;
  }

  public void setStatus(String status) {
    this.status = status;
  }

  public String getTitle() {
    return title;
  }

  public void setTitle(String title) {
    this.title = title;
  }

  public String getDescription() {
    return description;
  }

  public void setDescription(String description) {
    this.description = description;
  }

  public long getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(long createdAt) {
    this.createdAt = createdAt;
  }

  public long getUpdatedAt() {
    return updatedAt;
  }

  public void setUpdatedAt(long updatedAt) {
    this.updatedAt = updatedAt;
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

  public String getAssignedTo() {
    return assignedTo;
  }

  public void setAssignedTo(String assignedTo) {
    this.assignedTo = assignedTo;
  }

  public String getProcessedNote() {
    return processedNote;
  }

  public void setProcessedNote(String processedNote) {
    this.processedNote = processedNote;
  }

  public Long getProcessedAt() {
    return processedAt;
  }

  public void setProcessedAt(Long processedAt) {
    this.processedAt = processedAt;
  }
}
