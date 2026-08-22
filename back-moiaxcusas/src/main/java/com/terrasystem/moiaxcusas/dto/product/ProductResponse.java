package com.terrasystem.moiaxcusas.dto.product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ProductResponse(
    UUID id,
    String name,
    String description,
    BigDecimal price,
    int stock,
    String status,
    UUID categoryId,
    String categoryName,
    List<String> imageUrls,
    Instant createdAt,
    Double avgRating,
    Long reviewCount,
    boolean featured,
    List<VariantResponse> variants
) {}
