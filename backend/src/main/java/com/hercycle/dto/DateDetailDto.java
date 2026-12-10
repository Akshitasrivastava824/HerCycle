package com.hercycle.dto;

import java.time.LocalDate;
import java.util.List;

public record DateDetailDto(
        LocalDate date,
        boolean isPredictedPeriodDay,
        List<PeriodResponse> periods,
        List<SymptomResponse> symptoms
) {}
