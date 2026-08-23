package com.terrasystem.moiaxcusas.dto.newsletter;

import jakarta.validation.constraints.NotBlank;

public record NewsletterCampaignRequest(@NotBlank String subject, @NotBlank String body, String couponCode) {}
