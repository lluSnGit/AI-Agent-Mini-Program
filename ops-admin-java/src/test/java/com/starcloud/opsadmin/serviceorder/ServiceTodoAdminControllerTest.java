package com.starcloud.opsadmin.serviceorder;

import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.starcloud.opsadmin.serviceorder.dto.CreatePaidServiceOrderRequest;
import com.starcloud.opsadmin.serviceorder.dto.PaidServiceOrderResult;
import com.starcloud.opsadmin.serviceorder.model.ServiceTodoRecord;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(
    controllers = {ServiceOrderPaymentController.class, ServiceTodoAdminController.class},
    properties = "app.service-orders.internal-token=test-token"
)
@Import({})
class ServiceTodoAdminControllerTest {

  @Autowired
  private MockMvc mockMvc;

  @Autowired
  private ObjectMapper objectMapper;

  @MockBean
  private ServiceOrderService serviceOrderService;

  @Test
  void createPaidOrderEndpointDelegatesToService() throws Exception {
    CreatePaidServiceOrderRequest request = new CreatePaidServiceOrderRequest();
    request.setOrderNo("AI202603090003");
    request.setSource("market-insight-agent");
    request.setProductName("市场洞察分析智能体");
    request.setAmount(1588);

    PaidServiceOrderResult result = new PaidServiceOrderResult();
    result.setOk(true);
    result.setOrderId("svc_demo");
    result.setTodoId("todo_demo");

    when(serviceOrderService.createPaidOrder(org.mockito.ArgumentMatchers.any())).thenReturn(result);

    mockMvc.perform(post("/v1/internal/service-orders/paid")
            .header("X-Internal-Token", "test-token")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsBytes(request)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.ok", is(true)))
        .andExpect(jsonPath("$.orderId", is("svc_demo")))
        .andExpect(jsonPath("$.todoId", is("todo_demo")));
  }

  @Test
  void createPaidOrderEndpointRejectsInvalidInternalToken() throws Exception {
    CreatePaidServiceOrderRequest request = new CreatePaidServiceOrderRequest();
    request.setOrderNo("AI202603090004");
    request.setSource("openclaw-assistant");
    request.setProductName("OpenClaw 云端轻量版");
    request.setAmount(99);

    mockMvc.perform(post("/v1/internal/service-orders/paid")
            .header("X-Internal-Token", "wrong-token")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsBytes(request)))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void listTodosEndpointSupportsStatusFilter() throws Exception {
    ServiceTodoRecord todo = new ServiceTodoRecord();
    todo.setId("todo_demo");
    todo.setStatus(ServiceOrderService.TODO_STATUS_PENDING);
    todo.setTitle("跟进 OpenClaw");

    when(serviceOrderService.listTodos("pending")).thenReturn(java.util.List.of(todo));

    mockMvc.perform(get("/v1/admin/service-todos").param("status", "pending"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].id", is("todo_demo")))
        .andExpect(jsonPath("$[0].title", is("跟进 OpenClaw")));
  }

  @Test
  void updateTodoEndpointPassesActorHeader() throws Exception {
    ServiceTodoRecord todo = new ServiceTodoRecord();
    todo.setId("todo_demo");
    todo.setStatus(ServiceOrderService.TODO_STATUS_COMPLETED);
    todo.setAssignedTo("operator.a");

    when(serviceOrderService.updateTodo(eq("todo_demo"), org.mockito.ArgumentMatchers.any(), eq("operator.a")))
        .thenReturn(todo);

    mockMvc.perform(patch("/v1/admin/service-todos/todo_demo")
            .header("X-Admin-User", "operator.a")
            .contentType(MediaType.APPLICATION_JSON)
            .content("""
                {
                  "status": "completed",
                  "processedNote": "已完成交付"
                }
                """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status", is("completed")))
        .andExpect(jsonPath("$.assignedTo", is("operator.a")));

    verify(serviceOrderService).updateTodo(eq("todo_demo"), org.mockito.ArgumentMatchers.any(), eq("operator.a"));
  }
}
