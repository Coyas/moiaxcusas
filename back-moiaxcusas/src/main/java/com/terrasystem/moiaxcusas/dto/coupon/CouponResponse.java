package com.terrasystem.moiaxcusas.dto.coupon;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record CouponResponse(
    UUID id,
    String code,
    String discountType,
    BigDecimal discountValue,
    boolean active,
    Integer maxUses,
    int usesCount,
    Instant expiresAt,
    Instant createdAt
) {}
