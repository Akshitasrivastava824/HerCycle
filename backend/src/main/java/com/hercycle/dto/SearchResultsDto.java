package com.hercycle.dto;

import org.springframework.data.domain.Page;

public record SearchResultsDto(
        Page<PeriodResponse> periods,
        Page<SymptomResponse> symptoms,
        long totalPeriodsMatched,
        long totalSymptomsMatched
) {}
