package com.terrasystem.moiaxcusas.dto.user;

import jakarta.validation.constraints.*;

public record ChangePasswordRequest(
    @NotBlank String currentPassword,
    @NotBlank @Size(min = 6) String newPassword
) {}
