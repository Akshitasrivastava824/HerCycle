package com.hercycle.controller;

import com.hercycle.dto.CalendarMonthDto;
import com.hercycle.dto.DateDetailDto;
import com.hercycle.security.UserPrincipal;
import com.hercycle.service.CalendarService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/calendar")
@Tag(name = "Calendar", description = "Interactive menstrual calendar endpoints")
public class CalendarController {

    private final CalendarService calendarService;

    public CalendarController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @GetMapping
    @Operation(summary = "Get calendar highlights for a given year and month")
    public ResponseEntity<CalendarMonthDto> getMonthCalendar(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam int year,
            @RequestParam int month) {
        return ResponseEntity.ok(calendarService.getMonthCalendar(principal.getId(), year, month));
    }

    @GetMapping("/day")
    @Operation(summary = "Get full period and symptom records for a clicked date")
    public ResponseEntity<DateDetailDto> getDateDetails(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(calendarService.getDateDetails(principal.getId(), date));
    }
}
