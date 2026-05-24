package com.terrasystem.moiaxcusas.dto.address;

import jakarta.validation.constraints.*;

public record AddressRequest(
    @NotBlank String street,
    @NotBlank String city,
    @NotBlank String country,
    @NotBlank String zipCode,
    boolean isDefault
) {}
