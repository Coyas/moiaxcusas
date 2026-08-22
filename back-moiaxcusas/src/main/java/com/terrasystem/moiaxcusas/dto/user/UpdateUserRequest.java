package com.terrasystem.moiaxcusas.dto.user;

import jakarta.validation.constraints.*;

public record UpdateUserRequest(
    @NotBlank @Size(min = 2, max = 100) String name,
    String phone,
    @Size(max = 20) String nif
) {}
