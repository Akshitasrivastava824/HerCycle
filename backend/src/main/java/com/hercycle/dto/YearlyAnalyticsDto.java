package com.hercycle.dto;

import java.util.List;

public record YearlyAnalyticsDto(
        int year,
        int totalPeriodsRecorded,
        double averageCycleLengthDays,
        double averageBleedingDurationDays,
        long totalDaysWithPain,
        List<SymptomCount> mostFrequentSymptoms,
        List<MonthlyTrendPoint> monthlyComparison
) {
    public record SymptomCount(
            String symptom,
            String displayName,
            long count
    ) {}

    public record MonthlyTrendPoint(
            int month,
            String monthName,
            int periodCount,
            Double averageCycleLength,
            Double averageBleedingDuration,
            long painDaysCount,
            long symptomEntriesCount
    ) {}
}
