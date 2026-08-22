package com.terrasystem.moiaxcusas.dto.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderResponse(
    UUID id,
    String status,
    BigDecimal total,
    UUID addressId,
    List<OrderItemResponse> items,
    String paymentStatus,
    Instant createdAt,
    List<OrderStatusHistoryResponse> statusHistory,
    String trackingNumber,
    String carrier,
    String couponCode,
    BigDecimal discountAmount
) {}
