package com.terrasystem.moiaxcusas.dto.product;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record VariantRequest(@NotBlank String name, BigDecimal priceOverride, @NotNull @Min(0) Integer stock) {}
