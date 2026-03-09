package com.starcloud.opsadmin.serviceorder;

import com.starcloud.opsadmin.serviceorder.dto.CreatePaidServiceOrderRequest;
import com.starcloud.opsadmin.serviceorder.dto.PaidServiceOrderResult;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/internal/service-orders")
public class ServiceOrderPaymentController {

  private final ServiceOrderService serviceOrderService;

  public ServiceOrderPaymentController(ServiceOrderService serviceOrderService) {
    this.serviceOrderService = serviceOrderService;
  }

  @PostMapping("/paid")
  public PaidServiceOrderResult createPaidOrder(@Valid @RequestBody CreatePaidServiceOrderRequest request) {
    return serviceOrderService.createPaidOrder(request);
  }
}
