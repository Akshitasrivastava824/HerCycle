package com.hercycle.dto;

import java.time.LocalDate;
import java.util.List;

public record PredictionSummaryDto(
        LocalDate lastPeriodStartDate,
        LocalDate lastPeriodEndDate,
        LocalDate nextPredictedPeriodStartDate,
        LocalDate nextPredictedPeriodEndDate,
        boolean isManuallyOverridden,
        double averageCycleLengthDays,
        double averageBleedingDurationDays,
        Integer currentCycleDay,
        List<PredictedPeriodWindow> upcomingPeriods,
        String disclaimer
) {
    public record PredictedPeriodWindow(
            LocalDate predictedStartDate,
            LocalDate predictedEndDate
    ) {}
}
