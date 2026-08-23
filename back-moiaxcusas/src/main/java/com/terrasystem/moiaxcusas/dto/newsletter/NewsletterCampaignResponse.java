package com.terrasystem.moiaxcusas.dto.newsletter;

import java.time.Instant;
import java.util.UUID;

public record NewsletterCampaignResponse(
    UUID id,
    String subject,
    String body,
    int recipientCount,
    String couponCode,
    Instant sentAt
) {}
