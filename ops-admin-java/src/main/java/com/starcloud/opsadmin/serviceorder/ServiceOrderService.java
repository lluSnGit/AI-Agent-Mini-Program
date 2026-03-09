package com.starcloud.opsadmin.serviceorder;

import com.starcloud.opsadmin.serviceorder.dto.CreatePaidServiceOrderRequest;
import com.starcloud.opsadmin.serviceorder.dto.PaidServiceOrderResult;
import com.starcloud.opsadmin.serviceorder.dto.UpdateServiceTodoRequest;
import com.starcloud.opsadmin.serviceorder.model.ServiceCustomerInfo;
import com.starcloud.opsadmin.serviceorder.model.ServiceOrderRecord;
import com.starcloud.opsadmin.serviceorder.model.ServiceTodoRecord;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class ServiceOrderService {

  public static final String ORDER_STATUS_PENDING_ASSIGNMENT = "paid_pending_assignment";
  public static final String ORDER_STATUS_PROCESSING = "processing";
  public static final String ORDER_STATUS_COMPLETED = "completed";
  public static final String TODO_STATUS_PENDING = "pending";
  public static final String TODO_STATUS_PROCESSING = "processing";
  public static final String TODO_STATUS_COMPLETED = "completed";
  public static final String CLOUD_SYNC_STATUS_SYNCED = "synced";

  private final ServiceOrderFileStore fileStore;

  public ServiceOrderService(ServiceOrderFileStore fileStore) {
    this.fileStore = fileStore;
  }

  public PaidServiceOrderResult createPaidOrder(CreatePaidServiceOrderRequest request) {
    ServiceOrderRecord existingOrder = fileStore.findOrderByOrderNo(request.getOrderNo().trim());
    if (existingOrder != null) {
      ServiceTodoRecord existingTodo = fileStore.findTodoByOrderId(existingOrder.getId());
      PaidServiceOrderResult existingResult = new PaidServiceOrderResult();
      existingResult.setOk(true);
      existingResult.setOrderId(existingOrder.getId());
      existingResult.setTodoId(existingTodo == null ? null : existingTodo.getId());
      existingResult.setOrder(existingOrder);
      existingResult.setTodo(existingTodo);
      return existingResult;
    }

    long now = request.getPaidAt() != null ? request.getPaidAt() : Instant.now().toEpochMilli();
    String orderId = hasText(request.getId()) ? request.getId().trim() : createId("svc");
    String todoId = createId("todo");

    ServiceCustomerInfo customer = request.getCustomer() == null ? new ServiceCustomerInfo() : request.getCustomer();
    ServiceTodoRecord todo = buildTodo(request, orderId, todoId, customer, now);
    ServiceOrderRecord order = buildOrder(request, orderId, customer, todo, now);

    fileStore.upsertOrder(order);
    fileStore.upsertTodo(todo);

    PaidServiceOrderResult result = new PaidServiceOrderResult();
    result.setOk(true);
    result.setOrderId(order.getId());
    result.setTodoId(todo.getId());
    result.setOrder(order);
    result.setTodo(todo);
    return result;
  }

  public List<ServiceTodoRecord> listTodos() {
    return new ArrayList<>(fileStore.loadTodos());
  }

  public List<ServiceTodoRecord> listTodos(String status) {
    if (!hasText(status)) {
      return listTodos();
    }

    String normalizedStatus = status.trim();
    return fileStore.loadTodos().stream()
        .filter(item -> normalizedStatus.equals(item.getStatus()))
        .toList();
  }

  public List<ServiceOrderRecord> listOrders() {
    return new ArrayList<>(fileStore.loadOrders());
  }

  public ServiceTodoRecord getTodo(String todoId) {
    ServiceTodoRecord todo = fileStore.findTodoById(todoId);
    if (todo == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "service todo not found");
    }
    return todo;
  }

  public ServiceTodoRecord updateTodo(String todoId, UpdateServiceTodoRequest request, String actorId) {
    ServiceTodoRecord todo = getTodo(todoId);
    ServiceOrderRecord order = fileStore.findOrderById(todo.getOrderId());
    if (order == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "service order not found");
    }

    long now = Instant.now().toEpochMilli();
    todo.setStatus(request.getStatus());
    todo.setUpdatedAt(now);
    todo.setAssignedTo(firstNonBlank(request.getAssignedTo(), actorId, todo.getAssignedTo()));
    todo.setProcessedNote(blankToNull(request.getProcessedNote()));
    todo.setProcessedAt(TODO_STATUS_COMPLETED.equals(request.getStatus()) ? now : null);

    order.setStatus(mapOrderStatus(request.getStatus()));
    order.setUpdatedAt(now);
    order.setTodo(todo);

    fileStore.upsertTodo(todo);
    fileStore.upsertOrder(order);

    return todo;
  }

  private ServiceOrderRecord buildOrder(
      CreatePaidServiceOrderRequest request,
      String orderId,
      ServiceCustomerInfo customer,
      ServiceTodoRecord todo,
      long now
  ) {
    ServiceOrderRecord order = new ServiceOrderRecord();
    order.setId(orderId);
    order.setOrderNo(request.getOrderNo().trim());
    order.setSource(request.getSource().trim());
    order.setProductName(request.getProductName().trim());
    order.setAmount(request.getAmount());
    order.setAmountFen((int) Math.round(request.getAmount() * 100));
    order.setStatus(ORDER_STATUS_PENDING_ASSIGNMENT);
    order.setPaidAt(now);
    order.setUpdatedAt(now);
    order.setCloudSyncStatus(CLOUD_SYNC_STATUS_SYNCED);
    order.setCustomerOpenId(blankToNull(request.getCustomerOpenId()));
    order.setCustomer(customer);
    order.setQrOpenCount(0);
    order.setQrLastOpenedAt(null);
    order.setTodo(todo);
    return order;
  }

  private ServiceTodoRecord buildTodo(
      CreatePaidServiceOrderRequest request,
      String orderId,
      String todoId,
      ServiceCustomerInfo customer,
      long now
  ) {
    ServiceTodoRecord todo = new ServiceTodoRecord();
    todo.setId(todoId);
    todo.setOrderId(orderId);
    todo.setOrderNo(request.getOrderNo().trim());
    todo.setSource(request.getSource().trim());
    todo.setProductName(request.getProductName().trim());
    todo.setAmount(request.getAmount());
    todo.setStatus(TODO_STATUS_PENDING);
    todo.setTitle("跟进 " + request.getProductName().trim());
    todo.setDescription(buildTodoDescription(request, customer));
    todo.setCreatedAt(now);
    todo.setUpdatedAt(now);
    todo.setCustomerOpenId(blankToNull(request.getCustomerOpenId()));
    todo.setCustomer(customer);
    return todo;
  }

  private String buildTodoDescription(CreatePaidServiceOrderRequest request, ServiceCustomerInfo customer) {
    List<String> customerParts = new ArrayList<>();
    if (hasText(customer.getName())) {
      customerParts.add(customer.getName());
    }
    if (hasText(customer.getPhone())) {
      customerParts.add(customer.getPhone());
    }
    if (hasText(customer.getCompany())) {
      customerParts.add(customer.getCompany());
    }
    if (hasText(customer.getWechatNo())) {
      customerParts.add("微信号:" + customer.getWechatNo());
    }

    StringBuilder description = new StringBuilder();
    description.append("支付成功后自动创建的服务待办，订单号 ")
        .append(request.getOrderNo().trim())
        .append("，需要人工联系客户并推进交付");

    if (!customerParts.isEmpty()) {
      description.append("；客户信息：").append(String.join(" / ", customerParts));
    }

    return description.toString();
  }

  private String createId(String prefix) {
    return prefix + "_" + UUID.randomUUID().toString().replace("-", "").substring(0, 16);
  }

  private boolean hasText(String value) {
    return value != null && !value.trim().isEmpty();
  }

  private String firstNonBlank(String... values) {
    for (String value : values) {
      if (hasText(value)) {
        return value.trim();
      }
    }
    return null;
  }

  private String mapOrderStatus(String todoStatus) {
    return switch (todoStatus) {
      case TODO_STATUS_PROCESSING -> ORDER_STATUS_PROCESSING;
      case TODO_STATUS_COMPLETED -> ORDER_STATUS_COMPLETED;
      default -> ORDER_STATUS_PENDING_ASSIGNMENT;
    };
  }

  private String blankToNull(String value) {
    return hasText(value) ? value.trim() : null;
  }
}
