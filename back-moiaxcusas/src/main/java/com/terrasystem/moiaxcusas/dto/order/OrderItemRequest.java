package com.terrasystem.moiaxcusas.dto.order;

import jakarta.validation.constraints.*;
import java.util.UUID;

public record OrderItemRequest(@NotNull UUID productId, @Min(1) int quantity, UUID variantId) {}
