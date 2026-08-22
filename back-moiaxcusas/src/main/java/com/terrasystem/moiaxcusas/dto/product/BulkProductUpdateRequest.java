package com.terrasystem.moiaxcusas.dto.product;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.UUID;

public record BulkProductUpdateRequest(
    @NotEmpty List<UUID> productIds,
    String status,
    UUID categoryId
) {}
