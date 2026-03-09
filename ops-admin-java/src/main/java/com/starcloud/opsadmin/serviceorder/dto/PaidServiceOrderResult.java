package com.starcloud.opsadmin.serviceorder.dto;

import com.starcloud.opsadmin.serviceorder.model.ServiceOrderRecord;
import com.starcloud.opsadmin.serviceorder.model.ServiceTodoRecord;

public class PaidServiceOrderResult {

  private boolean ok;
  private String orderId;
  private String todoId;
  private ServiceOrderRecord order;
  private ServiceTodoRecord todo;

  public boolean isOk() {
    return ok;
  }

  public void setOk(boolean ok) {
    this.ok = ok;
  }

  public String getOrderId() {
    return orderId;
  }

  public void setOrderId(String orderId) {
    this.orderId = orderId;
  }

  public String getTodoId() {
    return todoId;
  }

  public void setTodoId(String todoId) {
    this.todoId = todoId;
  }

  public ServiceOrderRecord getOrder() {
    return order;
  }

  public void setOrder(ServiceOrderRecord order) {
    this.order = order;
  }

  public ServiceTodoRecord getTodo() {
    return todo;
  }

  public void setTodo(ServiceTodoRecord todo) {
    this.todo = todo;
  }
}
