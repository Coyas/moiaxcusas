package com.terrasystem.moiaxcusas.dto.product;

import java.math.BigDecimal;
import java.util.UUID;

public record VariantResponse(UUID id, String name, BigDecimal priceOverride, int stock) {}
