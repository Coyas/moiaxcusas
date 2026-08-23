package com.terrasystem.moiaxcusas.dto.stock;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record NotifyMeRequest(@NotBlank @Email String email) {}
