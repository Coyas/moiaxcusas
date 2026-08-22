package com.terrasystem.moiaxcusas.dto.order;

import jakarta.validation.constraints.NotBlank;

public record ReturnRequestPayload(@NotBlank String reason) {}
