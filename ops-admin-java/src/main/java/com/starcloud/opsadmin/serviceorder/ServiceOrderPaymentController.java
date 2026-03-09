package com.starcloud.opsadmin.serviceorder;

import com.starcloud.opsadmin.serviceorder.dto.CreatePaidServiceOrderRequest;
import com.starcloud.opsadmin.serviceorder.dto.PaidServiceOrderResult;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/v1/internal/service-orders")
public class ServiceOrderPaymentController {

  private final ServiceOrderService serviceOrderService;
  private final String internalToken;

  public ServiceOrderPaymentController(
      ServiceOrderService serviceOrderService,
      @Value("${app.service-orders.internal-token:}") String internalToken
  ) {
    this.serviceOrderService = serviceOrderService;
    this.internalToken = internalToken == null ? "" : internalToken.trim();
  }

  @PostMapping("/paid")
  public PaidServiceOrderResult createPaidOrder(
      @Valid @RequestBody CreatePaidServiceOrderRequest request,
      @RequestHeader(name = "X-Internal-Token", required = false) String requestToken
  ) {
    validateInternalToken(requestToken);
    return serviceOrderService.createPaidOrder(request);
  }

  private void validateInternalToken(String requestToken) {
    if (internalToken.isEmpty()) {
      return;
    }

    String incoming = requestToken == null ? "" : requestToken.trim();
    if (!internalToken.equals(incoming)) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid internal token");
    }
  }
}
