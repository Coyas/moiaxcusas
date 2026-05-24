package com.terrasystem.moiaxcusas.dto.product;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.UUID;

public record ProductRequest(
    @NotBlank String name,
    String description,
    @NotNull @DecimalMin("0.01") BigDecimal price,
    @Min(0) int stock,
    UUID categoryId
) {}
