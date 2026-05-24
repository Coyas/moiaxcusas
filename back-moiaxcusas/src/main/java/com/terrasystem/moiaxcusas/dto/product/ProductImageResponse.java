package com.terrasystem.moiaxcusas.dto.product;

import java.util.UUID;

public record ProductImageResponse(UUID id, String url, boolean isPrimary) {}
