package com.terrasystem.moiaxcusas.dto.order;

import java.time.Instant;
import java.util.UUID;

public record ReturnRequestResponse(
    UUID id, UUID orderId, String reason, String status, Instant createdAt, Instant resolvedAt
) {}
