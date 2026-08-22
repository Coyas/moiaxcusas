package com.terrasystem.moiaxcusas.controller;

import com.terrasystem.moiaxcusas.dto.analytics.AnalyticsSummary;
import com.terrasystem.moiaxcusas.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AnalyticsSummary> summary(
            @RequestParam(defaultValue = "30") int days,
            @RequestParam(defaultValue = "5") int topProductsLimit) {
        return ResponseEntity.ok(analyticsService.summary(days, topProductsLimit));
    }
}
