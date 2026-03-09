package com.starcloud.opsadmin.serviceorder.dto;

import com.starcloud.opsadmin.serviceorder.model.ServiceCustomerInfo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;

public class CreatePaidServiceOrderRequest {

  private String id;

  @NotBlank
  private String orderNo;

  @NotBlank
  private String source;

  @NotBlank
  private String productName;

  @DecimalMin(value = "0.01")
  private double amount;

  private Long paidAt;
  private String customerOpenId;

  @Valid
  private ServiceCustomerInfo customer;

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

  public Long getPaidAt() {
    return paidAt;
  }

  public void setPaidAt(Long paidAt) {
    this.paidAt = paidAt;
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
}
