package com.hercycle.controller;

import com.hercycle.dto.SymptomRequest;
import com.hercycle.dto.SymptomResponse;
import com.hercycle.security.UserPrincipal;
import com.hercycle.service.SymptomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/symptoms")
@Tag(name = "Pain & Symptom Tracking", description = "Record and manage daily pain and symptoms")
public class SymptomController {

    private final SymptomService symptomService;

    public SymptomController(SymptomService symptomService) {
        this.symptomService = symptomService;
    }

    @GetMapping
    @Operation(summary = "List paginated daily symptom records")
    public ResponseEntity<Page<SymptomResponse>> listSymptoms(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(symptomService.getSymptoms(principal.getId(), PageRequest.of(page, size)));
    }

    @GetMapping("/by-date")
    @Operation(summary = "Get symptom records for a specific date")
    public ResponseEntity<List<SymptomResponse>> getByDate(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(symptomService.getSymptomsByDate(principal.getId(), date));
    }

    @PostMapping
    @Operation(summary = "Create a daily pain and symptom record")
    public ResponseEntity<SymptomResponse> createSymptom(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SymptomRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(symptomService.createSymptom(principal.getId(), request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing daily symptom record")
    public ResponseEntity<SymptomResponse> updateSymptom(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody SymptomRequest request) {
        return ResponseEntity.ok(symptomService.updateSymptom(principal.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a daily symptom record")
    public ResponseEntity<Void> deleteSymptom(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        symptomService.deleteSymptom(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
