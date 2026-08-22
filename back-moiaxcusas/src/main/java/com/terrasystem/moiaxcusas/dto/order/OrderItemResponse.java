package com.terrasystem.moiaxcusas.dto.order;

import java.math.BigDecimal;
import java.util.UUID;

public record OrderItemResponse(UUID productId, String productName, int quantity, BigDecimal unitPrice, String variantName) {}
