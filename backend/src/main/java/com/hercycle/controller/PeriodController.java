package com.hercycle.controller;

import com.hercycle.dto.*;
import com.hercycle.security.UserPrincipal;
import com.hercycle.service.PeriodService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/periods")
@Tag(name = "Period Tracking", description = "Create, edit, delete periods and manage cycle predictions")
public class PeriodController {

    private final PeriodService periodService;

    public PeriodController(PeriodService periodService) {
        this.periodService = periodService;
    }

    @GetMapping
    @Operation(summary = "List paginated period records for current user")
    public ResponseEntity<Page<PeriodResponse>> listPeriods(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(periodService.getPeriods(principal.getId(), PageRequest.of(page, size)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single period record by ID")
    public ResponseEntity<PeriodResponse> getPeriod(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(periodService.getPeriodById(principal.getId(), id));
    }

    @PostMapping
    @Operation(summary = "Record a new menstrual period")
    public ResponseEntity<PeriodResponse> createPeriod(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PeriodRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(periodService.createPeriod(principal.getId(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing period record")
    public ResponseEntity<PeriodResponse> updatePeriod(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody PeriodRequest request) {
        return ResponseEntity.ok(periodService.updatePeriod(principal.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a period record")
    public ResponseEntity<Void> deletePeriod(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        periodService.deletePeriod(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/predicted-date")
    @Operation(summary = "Manually override predicted next period date")
    public ResponseEntity<PeriodResponse> overridePrediction(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ManualPredictionOverrideRequest request) {
        return ResponseEntity.ok(periodService.overridePredictedDate(principal.getId(), id, request));
    }

    @GetMapping("/prediction")
    @Operation(summary = "Get current cycle summary and estimated upcoming periods")
    public ResponseEntity<PredictionSummaryDto> getPrediction(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(periodService.getPredictionSummary(principal.getId()));
    }
}
