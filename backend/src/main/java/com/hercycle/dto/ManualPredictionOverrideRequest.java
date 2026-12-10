package com.hercycle.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record ManualPredictionOverrideRequest(
        @NotNull(message = "Predicted next start date is required")
        LocalDate manualPredictedNextStartDate
) {}
