package com.terrasystem.moiaxcusas.dto.analytics;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailyRevenuePoint(LocalDate day, BigDecimal revenue, long orderCount) {}
