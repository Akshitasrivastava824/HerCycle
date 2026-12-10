package com.hercycle.dto;

import java.time.LocalDate;
import java.util.List;

public record CalendarMonthDto(
        int year,
        int month,
        List<CalendarDayDto> days
) {
    public record CalendarDayDto(
            LocalDate date,
            boolean isActualPeriodDay,
            boolean isPredictedPeriodDay,
            boolean hasPain,
            boolean hasSymptoms,
            String painIntensity,
            List<String> symptomLabels
    ) {}
}
