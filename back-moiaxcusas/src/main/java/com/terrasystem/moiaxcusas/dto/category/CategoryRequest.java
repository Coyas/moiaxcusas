package com.terrasystem.moiaxcusas.dto.category;

import jakarta.validation.constraints.*;
import java.util.UUID;

public record CategoryRequest(
    @NotBlank @Size(min = 2, max = 100) String name,
    @NotBlank String slug,
    UUID parentId
) {}
