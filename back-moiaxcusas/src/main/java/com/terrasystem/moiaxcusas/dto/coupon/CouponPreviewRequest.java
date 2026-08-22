package com.terrasystem.moiaxcusas.dto.coupon;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record CouponPreviewRequest(@NotBlank String code, @NotNull @Positive BigDecimal subtotal) {}
