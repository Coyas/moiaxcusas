package com.terrasystem.moiaxcusas.dto.address;

import java.util.UUID;

public record AddressResponse(UUID id, String street, String city, String country, String zipCode, boolean isDefault) {}
