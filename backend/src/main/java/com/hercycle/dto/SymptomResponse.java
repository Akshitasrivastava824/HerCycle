package com.hercycle.dto;

import com.hercycle.entity.PainIntensity;
import com.hercycle.entity.SymptomType;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

public record SymptomResponse(
        Long id,
        LocalDate recordDate,
        PainIntensity painIntensity,
        String painIntensityLabel,
        Set<SymptomType> symptoms,
        LocalDate painStartDate,
        LocalDate painEndDate,
        Boolean painBeforePeriod,
        Boolean painDuringPeriod,
        Boolean painAfterPeriod,
        Boolean experiencedPainPreviousCycle,
        Long periodRecordId,
        String otherSymptomText,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}
