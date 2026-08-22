package com.terrasystem.moiaxcusas.service;

import com.terrasystem.moiaxcusas.dto.analytics.AnalyticsSummary;
import com.terrasystem.moiaxcusas.dto.analytics.DailyRevenuePoint;
import com.terrasystem.moiaxcusas.dto.analytics.TopProduct;
import com.terrasystem.moiaxcusas.repository.OrderItemRepository;
import com.terrasystem.moiaxcusas.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    @Transactional(readOnly = true)
    public AnalyticsSummary summary(int days, int topProductsLimit) {
        Instant since = Instant.now().truncatedTo(ChronoUnit.DAYS).minus(days, ChronoUnit.DAYS);

        var dailyRevenue = orderRepository.findDailyRevenueSince(since).stream()
                .map(row -> new DailyRevenuePoint(toLocalDate(row[0]), (BigDecimal) row[1], ((Number) row[2]).longValue()))
                .toList();

        var topProducts = orderItemRepository.findTopProductsSince(since, topProductsLimit).stream()
                .map(row -> new TopProduct(
                        (UUID) row[0], (String) row[1],
                        ((Number) row[2]).longValue(), (BigDecimal) row[3]))
                .toList();

        return new AnalyticsSummary(dailyRevenue, topProducts);
    }

    private LocalDate toLocalDate(Object value) {
        if (value instanceof LocalDate localDate) return localDate;
        if (value instanceof java.sql.Date sqlDate) return sqlDate.toLocalDate();
        if (value instanceof java.util.Date date) return date.toInstant().atZone(ZoneOffset.UTC).toLocalDate();
        return LocalDate.parse(value.toString());
    }
}
