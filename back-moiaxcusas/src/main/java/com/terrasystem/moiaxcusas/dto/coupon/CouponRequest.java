package com.terrasystem.moiaxcusas.dto.coupon;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.time.Instant;

public record CouponRequest(
    @NotBlank String code,
    @NotBlank String discountType,
    @NotNull @Positive BigDecimal discountValue,
    Integer maxUses,
    Instant expiresAt
) {}
