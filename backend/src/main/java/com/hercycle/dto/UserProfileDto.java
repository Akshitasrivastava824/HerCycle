package com.hercycle.dto;

import com.hercycle.entity.AuthProvider;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record UserProfileDto(
        Long id,
        String fullName,
        String email,
        AuthProvider authProvider,
        String avatarUrl,
        Integer defaultCycleLength,
        Integer defaultPeriodLength,
        LocalDate dateOfBirth,
        LocalDateTime createdAt
) {}
