package com.terrasystem.moiaxcusas.dto.category;

import java.util.List;
import java.util.UUID;

public record CategoryResponse(UUID id, String name, String slug, UUID parentId, List<CategoryResponse> children) {}
