package com.terrasystem.moiaxcusas.dto.auth;

public record AuthResponse(String token, String email, String name, String role, String userId) {}
