package com.terrasystem.moiaxcusas.dto.order;

import java.time.Instant;

public record OrderStatusHistoryResponse(String status, Instant changedAt) {}
