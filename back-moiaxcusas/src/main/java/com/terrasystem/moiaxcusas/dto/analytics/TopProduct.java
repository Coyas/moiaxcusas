package com.terrasystem.moiaxcusas.dto.analytics;

import java.math.BigDecimal;
import java.util.UUID;

public record TopProduct(UUID productId, String productName, long unitsSold, BigDecimal revenue) {}
