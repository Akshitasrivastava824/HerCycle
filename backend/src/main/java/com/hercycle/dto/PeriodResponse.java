package com.hercycle.dto;

import com.hercycle.entity.FlowIntensity;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record PeriodResponse(
        Long id,
        LocalDate startDate,
        LocalDate endDate,
        Integer bleedingDurationDays,
        Integer cycleLengthDays,
        FlowIntensity flowIntensity,
        Boolean experiencedPainPreviousCycle,
        LocalDate predictedNextStartDate,
        LocalDate manualPredictedNextStartDate,
        LocalDate effectivePredictedNextStartDate,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
