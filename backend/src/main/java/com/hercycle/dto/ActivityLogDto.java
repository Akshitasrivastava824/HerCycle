package com.hercycle.dto;

import java.time.LocalDateTime;

public record ActivityLogDto(
        Long id,
        String actionType,
        String description,
        String ipAddress,
        LocalDateTime createdAt
) {}
