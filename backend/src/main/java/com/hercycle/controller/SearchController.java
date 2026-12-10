package com.hercycle.controller;

import com.hercycle.dto.MonthComparisonDto;
import com.hercycle.dto.SearchResultsDto;
import com.hercycle.entity.PainIntensity;
import com.hercycle.entity.SymptomType;
import com.hercycle.security.UserPrincipal;
import com.hercycle.service.SearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/search")
@Tag(name = "Advanced Search & Filter", description = "Search menstrual history by date, pain, symptoms, and compare months")
public class SearchController {

    private final SearchService searchService;

    public SearchController(SearchService searchService) {
        this.searchService = searchService;
    }

    @GetMapping("/records")
    @Operation(summary = "Search periods and symptom records with flexible filters and pagination")
    public ResponseEntity<SearchResultsDto> searchRecords(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate specificDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) PainIntensity painIntensity,
            @RequestParam(required = false) SymptomType symptom,
            @RequestParam(required = false) Boolean hasPain,
            @RequestParam(required = false) Integer lastMonths,
            @RequestParam(defaultValue = "ALL") String recordType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(searchService.searchRecords(
                principal.getId(),
                month,
                year,
                specificDate,
                startDate,
                endDate,
                painIntensity,
                symptom,
                hasPain,
                lastMonths,
                recordType,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"))
        ));
    }

    @GetMapping("/compare-months")
    @Operation(summary = "Compare pain levels, symptoms, and bleeding between two months")
    public ResponseEntity<MonthComparisonDto> compareMonths(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam int year1,
            @RequestParam int month1,
            @RequestParam int year2,
            @RequestParam int month2) {
        return ResponseEntity.ok(searchService.compareMonths(principal.getId(), year1, month1, year2, month2));
    }
}
