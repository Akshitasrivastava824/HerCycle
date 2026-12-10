package com.hercycle.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record MonthlyAnalyticsDto(
        int year,
        int month,
        String monthLabel,
        LocalDate periodStartDate,
        LocalDate periodEndDate,
        Integer cycleLengthDays,
        Integer bleedingDurationDays,
        String dominantPainIntensity,
        long painDaysCount,
        long noPainDaysCount,
        List<String> symptomsRecorded,
        Map<String, Long> symptomFrequency,
        Map<String, Long> painIntensityBreakdown,
        PreviousMonthComparison comparisonWithPreviousMonth
) {
    public record PreviousMonthComparison(
            String previousMonthLabel,
            Integer previousCycleLengthDays,
            Integer previousBleedingDurationDays,
            long previousPainDaysCount,
            Integer cycleLengthDelta,
            Integer bleedingDurationDelta,
            long painDaysDelta
    ) {}
}
