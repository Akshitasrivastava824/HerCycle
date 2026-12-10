package com.hercycle.dto;

import java.util.Map;

public record MonthComparisonDto(
        MonthStats month1,
        MonthStats month2,
        double painDaysDifference,
        double averageBleedingDurationDifference
) {
    public record MonthStats(
            int year,
            int month,
            String label,
            int periodCount,
            double averageBleedingDuration,
            long symptomEntryCount,
            long painDaysCount,
            long noPainDaysCount,
            String highestPainIntensity,
            Map<String, Long> painIntensityCounts,
            Map<String, Long> symptomCounts
    ) {}
}
