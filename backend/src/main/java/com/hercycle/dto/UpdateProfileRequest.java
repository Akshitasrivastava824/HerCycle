package com.hercycle.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120)
        String fullName,

        @Min(value = 18, message = "Cycle length must be at least 18 days")
        @Max(value = 60, message = "Cycle length must be at most 60 days")
        Integer defaultCycleLength,

        @Min(value = 1, message = "Period length must be at least 1 day")
        @Max(value = 15, message = "Period length must be at most 15 days")
        Integer defaultPeriodLength,

        LocalDate dateOfBirth
) {}
