package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.coupon.*;
import com.terrasystem.moiaxcusas.entity.Coupon;
import com.terrasystem.moiaxcusas.entity.enums.DiscountType;
import com.terrasystem.moiaxcusas.exception.BusinessException;
import com.terrasystem.moiaxcusas.exception.ResourceNotFoundException;
import com.terrasystem.moiaxcusas.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    @Transactional(readOnly = true)
    public Page<CouponResponse> findAll(Pageable pageable) {
        return couponRepository.findAll(pageable).map(this::toResponse);
    }

    @Transactional
    public CouponResponse create(CouponRequest req) {
        if (couponRepository.findByCodeIgnoreCase(req.code()).isPresent()) {
            throw new BusinessException("Já existe um cupão com este código");
        }
        Coupon coupon = Coupon.builder()
                .code(req.code().toUpperCase())
                .discountType(DiscountType.valueOf(req.discountType().toUpperCase()))
                .discountValue(req.discountValue())
                .maxUses(req.maxUses())
                .expiresAt(req.expiresAt())
                .build();
        return toResponse(couponRepository.save(coupon));
    }

    @Transactional
    public CouponResponse setActive(UUID id, boolean active) {
        Coupon coupon = getCoupon(id);
        coupon.setActive(active);
        return toResponse(couponRepository.save(coupon));
    }

    @Transactional
    public void delete(UUID id) {
        if (!couponRepository.existsById(id)) throw new ResourceNotFoundException("Coupon not found");
        couponRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public CouponPreviewResponse preview(String code, BigDecimal subtotal) {
        Coupon coupon = validate(code);
        BigDecimal discount = computeDiscount(coupon, subtotal);
        return new CouponPreviewResponse(discount, subtotal.subtract(discount));
    }

    /** Validates the coupon and atomically registers a use. Called once, at order creation. */
    @Transactional
    public BigDecimal redeem(String code, BigDecimal subtotal) {
        Coupon coupon = validate(code);
        BigDecimal discount = computeDiscount(coupon, subtotal);
        coupon.setUsesCount(coupon.getUsesCount() + 1);
        couponRepository.save(coupon);
        return discount;
    }

    /** Checks the coupon exists, is active, unexpired and not exhausted — without registering a use. */
    @Transactional(readOnly = true)
    public Coupon validate(String code) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code)
                .orElseThrow(() -> new BusinessException("Cupão inválido"));
        if (!coupon.isActive()) throw new BusinessException("Cupão inativo");
        if (coupon.getExpiresAt() != null && coupon.getExpiresAt().isBefore(Instant.now())) {
            throw new BusinessException("Cupão expirado");
        }
        if (coupon.getMaxUses() != null && coupon.getUsesCount() >= coupon.getMaxUses()) {
            throw new BusinessException("Cupão esgotado");
        }
        return coupon;
    }

    private BigDecimal computeDiscount(Coupon coupon, BigDecimal subtotal) {
        BigDecimal discount = coupon.getDiscountType() == DiscountType.PERCENTAGE
                ? subtotal.multiply(coupon.getDiscountValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
                : coupon.getDiscountValue();
        return discount.min(subtotal);
    }

    private Coupon getCoupon(UUID id) {
        return couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found"));
    }

    private CouponResponse toResponse(Coupon c) {
        return new CouponResponse(
                c.getId(), c.getCode(), c.getDiscountType().name(), c.getDiscountValue(),
                c.isActive(), c.getMaxUses(), c.getUsesCount(), c.getExpiresAt(), c.getCreatedAt());
    }
}
