package com.terrasystem.moiaxcusas.dto.invoice;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record InvoiceResponse(
        UUID id,
        UUID orderId,
        String number,
        Instant issueDate,
        BigDecimal netAmount,
        BigDecimal taxAmount,
        BigDecimal grossAmount,
        BigDecimal taxRate,
        String customerName,
        String customerNif,
        String status
) {}
