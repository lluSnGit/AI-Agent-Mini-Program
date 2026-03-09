package com.starcloud.opsadmin.serviceorder;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.starcloud.opsadmin.serviceorder.dto.CreatePaidServiceOrderRequest;
import com.starcloud.opsadmin.serviceorder.dto.PaidServiceOrderResult;
import com.starcloud.opsadmin.serviceorder.dto.UpdateServiceTodoRequest;
import com.starcloud.opsadmin.serviceorder.model.ServiceCustomerInfo;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class ServiceOrderServiceTest {

  @TempDir
  Path tempDir;

  @Test
  void createPaidOrderCreatesOrderAndTodo() {
    ServiceOrderStorageProperties properties = new ServiceOrderStorageProperties();
    properties.setStorageDir(tempDir.toString());

    ServiceOrderFileStore fileStore = new ServiceOrderFileStore(new ObjectMapper(), properties);
    ServiceOrderService service = new ServiceOrderService(fileStore);

    CreatePaidServiceOrderRequest request = new CreatePaidServiceOrderRequest();
    request.setOrderNo("AI202603090001");
    request.setSource("openclaw-assistant");
    request.setProductName("OpenClaw 云端轻量版");
    request.setAmount(99);
    request.setPaidAt(1741516800000L);
    request.setCustomerOpenId("openid-demo");

    ServiceCustomerInfo customer = new ServiceCustomerInfo();
    customer.setName("张三");
    customer.setPhone("13800000000");
    customer.setCompany("星云科技");
    customer.setWechatNo("starcloud-service");
    request.setCustomer(customer);

    PaidServiceOrderResult result = service.createPaidOrder(request);

    assertThat(result.isOk()).isTrue();
    assertThat(result.getOrderId()).startsWith("svc_");
    assertThat(result.getTodoId()).startsWith("todo_");
    assertThat(result.getOrder().getStatus()).isEqualTo(ServiceOrderService.ORDER_STATUS_PENDING_ASSIGNMENT);
    assertThat(result.getOrder().getAmountFen()).isEqualTo(9900);
    assertThat(result.getOrder().getTodo().getId()).isEqualTo(result.getTodoId());
    assertThat(result.getTodo().getTitle()).isEqualTo("跟进 OpenClaw 云端轻量版");
    assertThat(result.getTodo().getDescription()).contains("订单号 AI202603090001");
    assertThat(result.getTodo().getDescription()).contains("微信号:starcloud-service");
    assertThat(service.listOrders()).hasSize(1);
    assertThat(service.listTodos()).hasSize(1);
    assertThat(service.listTodos().get(0).getCustomer().getPhone()).isEqualTo("13800000000");
  }

  @Test
  void updateTodoChangesTodoAndOrderStatus() {
    ServiceOrderStorageProperties properties = new ServiceOrderStorageProperties();
    properties.setStorageDir(tempDir.toString());

    ServiceOrderFileStore fileStore = new ServiceOrderFileStore(new ObjectMapper(), properties);
    ServiceOrderService service = new ServiceOrderService(fileStore);

    CreatePaidServiceOrderRequest request = new CreatePaidServiceOrderRequest();
    request.setOrderNo("AI202603090002");
    request.setSource("geo-agent");
    request.setProductName("GEO智能体");
    request.setAmount(399);

    PaidServiceOrderResult created = service.createPaidOrder(request);

    UpdateServiceTodoRequest update = new UpdateServiceTodoRequest();
    update.setStatus(ServiceOrderService.TODO_STATUS_PROCESSING);
    update.setAssignedTo("operator.a");
    update.setProcessedNote("已联系客户，待提交素材");

    var updatedTodo = service.updateTodo(created.getTodoId(), update, "operator.b");

    assertThat(updatedTodo.getStatus()).isEqualTo(ServiceOrderService.TODO_STATUS_PROCESSING);
    assertThat(updatedTodo.getAssignedTo()).isEqualTo("operator.a");
    assertThat(updatedTodo.getProcessedNote()).isEqualTo("已联系客户，待提交素材");
    assertThat(updatedTodo.getProcessedAt()).isNull();
    assertThat(service.getTodo(created.getTodoId()).getStatus()).isEqualTo(ServiceOrderService.TODO_STATUS_PROCESSING);
    assertThat(service.listOrders().get(0).getStatus()).isEqualTo(ServiceOrderService.ORDER_STATUS_PROCESSING);
  }

  @Test
  void createPaidOrderIsIdempotentByOrderNo() {
    ServiceOrderStorageProperties properties = new ServiceOrderStorageProperties();
    properties.setStorageDir(tempDir.toString());

    ServiceOrderFileStore fileStore = new ServiceOrderFileStore(new ObjectMapper(), properties);
    ServiceOrderService service = new ServiceOrderService(fileStore);

    CreatePaidServiceOrderRequest first = new CreatePaidServiceOrderRequest();
    first.setOrderNo("AI202603090008");
    first.setSource("geo-agent");
    first.setProductName("GEO智能体服务");
    first.setAmount(399);
    first.setPaidAt(1741516800000L);

    PaidServiceOrderResult created = service.createPaidOrder(first);

    CreatePaidServiceOrderRequest duplicate = new CreatePaidServiceOrderRequest();
    duplicate.setOrderNo("AI202603090008");
    duplicate.setSource("geo-agent");
    duplicate.setProductName("GEO智能体服务");
    duplicate.setAmount(399);
    duplicate.setPaidAt(1741516805000L);

    PaidServiceOrderResult repeated = service.createPaidOrder(duplicate);

    assertThat(repeated.getOrderId()).isEqualTo(created.getOrderId());
    assertThat(repeated.getTodoId()).isEqualTo(created.getTodoId());
    assertThat(service.listOrders()).hasSize(1);
    assertThat(service.listTodos()).hasSize(1);
  }
}
