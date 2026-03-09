package com.starcloud.opsadmin.serviceorder;

import com.starcloud.opsadmin.serviceorder.dto.UpdateServiceTodoRequest;
import com.starcloud.opsadmin.serviceorder.model.ServiceTodoRecord;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/admin/service-todos")
public class ServiceTodoAdminController {

  private final ServiceOrderService serviceOrderService;

  public ServiceTodoAdminController(ServiceOrderService serviceOrderService) {
    this.serviceOrderService = serviceOrderService;
  }

  @GetMapping
  public List<ServiceTodoRecord> listTodos(@RequestParam(required = false) String status) {
    return serviceOrderService.listTodos(status);
  }

  @GetMapping("/{todoId}")
  public ServiceTodoRecord getTodo(@PathVariable String todoId) {
    return serviceOrderService.getTodo(todoId);
  }

  @PatchMapping("/{todoId}")
  public ServiceTodoRecord updateTodo(
      @PathVariable String todoId,
      @Valid @RequestBody UpdateServiceTodoRequest request,
      @RequestHeader(name = "X-Admin-User", required = false) String actorId
  ) {
    return serviceOrderService.updateTodo(todoId, request, actorId);
  }
}
