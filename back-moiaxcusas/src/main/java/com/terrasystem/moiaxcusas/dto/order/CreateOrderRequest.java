package com.terrasystem.moiaxcusas.dto.order;

import jakarta.validation.constraints.*;
import java.util.List;
import java.util.UUID;

public record CreateOrderRequest(
    @NotNull UUID addressId,
    @NotEmpty List<OrderItemRequest> items,
    @NotBlank String paymentMethod,
    String couponCode
) {}
