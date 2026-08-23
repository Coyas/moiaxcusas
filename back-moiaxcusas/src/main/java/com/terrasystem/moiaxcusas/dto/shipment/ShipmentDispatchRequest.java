package com.terrasystem.moiaxcusas.dto.shipment;

import jakarta.validation.constraints.NotBlank;

public record ShipmentDispatchRequest(@NotBlank String carrier, String trackingNumber, String trackingUrl) {}
