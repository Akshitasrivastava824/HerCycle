package com.hercycle.dto;

import com.hercycle.entity.PainIntensity;
import com.hercycle.entity.SymptomType;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.Set;

public record SymptomRequest(
        @NotNull(message = "Record date is required")
        LocalDate recordDate,

        @NotNull(message = "Pain intensity is required")
        PainIntensity painIntensity,

        Set<SymptomType> symptoms,

        LocalDate painStartDate,
        LocalDate painEndDate,

        Boolean painBeforePeriod,
        Boolean painDuringPeriod,
        Boolean painAfterPeriod,
        Boolean experiencedPainPreviousCycle,

        Long periodRecordId,
        String otherSymptomText,
        String notes
) {}
