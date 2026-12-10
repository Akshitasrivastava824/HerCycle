package com.hercycle.controller;

import com.hercycle.dto.MonthlyAnalyticsDto;
import com.hercycle.dto.YearlyAnalyticsDto;
import com.hercycle.security.UserPrincipal;
import com.hercycle.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
@Tag(name = "Analytics", description = "Monthly and yearly menstrual cycle and symptom analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/monthly")
    @Operation(summary = "Get monthly analytics and comparison with previous month")
    public ResponseEntity<MonthlyAnalyticsDto> getMonthlyAnalytics(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam int year,
            @RequestParam int month) {
        return ResponseEntity.ok(analyticsService.getMonthlyAnalytics(principal.getId(), year, month));
    }

    @GetMapping("/yearly")
    @Operation(summary = "Get yearly analytics and 12-month breakdown")
    public ResponseEntity<YearlyAnalyticsDto> getYearlyAnalytics(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam int year) {
        return ResponseEntity.ok(analyticsService.getYearlyAnalytics(principal.getId(), year));
    }
}
