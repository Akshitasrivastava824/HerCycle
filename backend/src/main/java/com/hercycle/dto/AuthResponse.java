package com.hercycle.dto;

public record AuthResponse(
        String token,
        String tokenType,
        UserProfileDto user
) {}
