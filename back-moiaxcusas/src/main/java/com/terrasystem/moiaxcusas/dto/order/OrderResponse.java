package com.terrasystem.moiaxcusas.dto.order;

import com.terrasystem.moiaxcusas.dto.shipment.ShipmentResponse;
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
    ShipmentResponse shipment,
    String couponCode,
    BigDecimal discountAmount
) {}
