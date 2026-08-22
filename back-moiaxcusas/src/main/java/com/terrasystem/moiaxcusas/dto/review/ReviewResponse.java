package com.terrasystem.moiaxcusas.dto.review;

import java.time.Instant;
import java.util.UUID;

public record ReviewResponse(
    UUID id, UUID userId, String userName, int rating, String comment, Instant createdAt,
    boolean approved, UUID productId, String productName
) {}
