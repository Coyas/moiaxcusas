package com.terrasystem.moiaxcusas.dto.shipment;

import java.time.Instant;
import java.util.UUID;

public record ShipmentResponse(
    UUID id,
    UUID orderId,
    String carrier,
    String status,
    String trackingNumber,
    String trackingUrl,
    Instant createdAt,
    Instant dispatchedAt,
    Instant deliveredAt
) {}
