package com.hercycle.dto;

import com.hercycle.entity.FlowIntensity;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record PeriodRequest(
        @NotNull(message = "Period start date is required")
        LocalDate startDate,

        LocalDate endDate,

        Integer bleedingDurationDays,

        FlowIntensity flowIntensity,

        Boolean experiencedPainPreviousCycle,

        LocalDate manualPredictedNextStartDate,

        String notes
) {}
