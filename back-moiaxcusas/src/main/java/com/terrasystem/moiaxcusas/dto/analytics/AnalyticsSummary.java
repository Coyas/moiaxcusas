package com.terrasystem.moiaxcusas.dto.analytics;

import java.util.List;

public record AnalyticsSummary(List<DailyRevenuePoint> dailyRevenue, List<TopProduct> topProducts) {}
