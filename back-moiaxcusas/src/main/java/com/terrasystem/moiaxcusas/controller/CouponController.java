package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.coupon.*;
import com.terrasystem.moiaxcusas.service.CouponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    @PostMapping("/api/coupons/validate")
    public ResponseEntity<CouponPreviewResponse> validate(@Valid @RequestBody CouponPreviewRequest req) {
        return ResponseEntity.ok(couponService.preview(req.code(), req.subtotal()));
    }

    @GetMapping("/api/admin/coupons")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<CouponResponse>> findAll(Pageable pageable) {
        return ResponseEntity.ok(couponService.findAll(pageable));
    }

    @PostMapping("/api/admin/coupons")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CouponResponse> create(@Valid @RequestBody CouponRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(couponService.create(req));
    }

    @PutMapping("/api/admin/coupons/{id}/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CouponResponse> setActive(@PathVariable UUID id, @RequestParam boolean active) {
        return ResponseEntity.ok(couponService.setActive(id, active));
    }

    @DeleteMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        couponService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
