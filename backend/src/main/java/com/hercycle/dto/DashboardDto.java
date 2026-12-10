package com.hercycle.dto;

import java.time.LocalDate;
import java.util.List;

public record DashboardDto(
        String userName,
        LocalDate lastPeriodDate,
        LocalDate nextPredictedPeriodDate,
        double averageCycleLength,
        double averageBleedingDuration,
        Integer currentCycleDay,
        String currentCyclePhase,
        List<PeriodResponse> monthlyHistory,
        List<ActivityItem> recentActivity,
        List<PredictionSummaryDto.PredictedPeriodWindow> upcomingPredictedPeriods,
        String disclaimer
) {
    public record ActivityItem(
            String type,
            LocalDate date,
            String title,
            String subtitle
    ) {}
}
