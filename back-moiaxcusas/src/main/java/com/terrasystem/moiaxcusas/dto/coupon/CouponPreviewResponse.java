package com.terrasystem.moiaxcusas.dto.coupon;

import java.math.BigDecimal;

public record CouponPreviewResponse(BigDecimal discountAmount, BigDecimal newTotal) {}
