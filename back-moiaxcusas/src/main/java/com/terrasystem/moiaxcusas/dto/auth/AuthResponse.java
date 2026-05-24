package com.terrasystem.moiaxcusas.dto.auth;

public record AuthResponse(String token, String email, String role, String userId) {}
