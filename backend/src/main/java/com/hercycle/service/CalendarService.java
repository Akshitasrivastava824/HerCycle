package com.hercycle.service;

import com.hercycle.dto.*;
import com.hercycle.entity.DailySymptomRecord;
import com.hercycle.entity.PainIntensity;
import com.hercycle.entity.PeriodRecord;
import com.hercycle.entity.SymptomType;
import com.hercycle.repository.DailySymptomRecordRepository;
import com.hercycle.repository.PeriodRecordRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

@Service
public class CalendarService {

    private final PeriodRecordRepository periodRepository;
    private final DailySymptomRecordRepository symptomRepository;
    private final PeriodService periodService;

    public CalendarService(
            PeriodRecordRepository periodRepository,
            DailySymptomRecordRepository symptomRepository,
            PeriodService periodService) {
        this.periodRepository = periodRepository;
        this.symptomRepository = symptomRepository;
        this.periodService = periodService;
    }

    public CalendarMonthDto getMonthCalendar(Long userId, int year, int month) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDate monthStart = ym.atDay(1);
        LocalDate monthEnd = ym.atEndOfMonth();

        List<PeriodRecord> periods = periodRepository.findOverlappingPeriods(userId, monthStart, monthEnd);
        List<DailySymptomRecord> symptoms = symptomRepository
                .findByUserIdAndRecordDateBetweenOrderByRecordDateAsc(userId, monthStart, monthEnd);
        PredictionSummaryDto prediction = periodService.getPredictionSummary(userId);

        Set<LocalDate> actualPeriodDays = new HashSet<>();
        for (PeriodRecord p : periods) {
            LocalDate pEnd = p.getEndDate() != null ? p.getEndDate() : p.getStartDate();
            LocalDate cursor = p.getStartDate().isBefore(monthStart) ? monthStart : p.getStartDate();
            LocalDate limit = pEnd.isAfter(monthEnd) ? monthEnd : pEnd;
            while (!cursor.isAfter(limit)) {
                actualPeriodDays.add(cursor);
                cursor = cursor.plusDays(1);
            }
        }

        Set<LocalDate> predictedDays = new HashSet<>();
        if (prediction.upcomingPeriods() != null) {
            for (PredictionSummaryDto.PredictedPeriodWindow w : prediction.upcomingPeriods()) {
                LocalDate cursor = w.predictedStartDate();
                while (!cursor.isAfter(w.predictedEndDate())) {
                    if (!cursor.isBefore(monthStart) && !cursor.isAfter(monthEnd) && !actualPeriodDays.contains(cursor)) {
                        predictedDays.add(cursor);
                    }
                    cursor = cursor.plusDays(1);
                }
            }
        }

        Map<LocalDate, List<DailySymptomRecord>> symptomsByDate = new HashMap<>();
        for (DailySymptomRecord s : symptoms) {
            symptomsByDate.computeIfAbsent(s.getRecordDate(), k -> new ArrayList<>()).add(s);
        }

        List<CalendarMonthDto.CalendarDayDto> days = new ArrayList<>();
        for (int d = 1; d <= ym.lengthOfMonth(); d++) {
            LocalDate date = ym.atDay(d);
            List<DailySymptomRecord> daySymptoms = symptomsByDate.getOrDefault(date, List.of());

            PainIntensity maxPain = daySymptoms.stream()
                    .map(DailySymptomRecord::getPainIntensity)
                    .max(Comparator.comparingInt(PainIntensity::getSeverityRank))
                    .orElse(null);

            boolean hasPain = maxPain != null && maxPain.hasPain();
            List<String> symLabels = daySymptoms.stream()
                    .flatMap(s -> s.getSymptoms().stream())
                    .map(SymptomType::getDisplayName)
                    .distinct()
                    .toList();

            days.add(new CalendarMonthDto.CalendarDayDto(
                    date,
                    actualPeriodDays.contains(date),
                    predictedDays.contains(date),
                    hasPain,
                    !daySymptoms.isEmpty(),
                    maxPain != null ? maxPain.getDisplayName() : null,
                    symLabels
            ));
        }

        return new CalendarMonthDto(year, month, days);
    }

    public DateDetailDto getDateDetails(Long userId, LocalDate date) {
        List<PeriodResponse> periods = periodRepository.findOverlappingPeriods(userId, date, date)
                .stream()
                .map(PeriodService::toResponse)
                .toList();

        List<SymptomResponse> symptoms = symptomRepository
                .findByUserIdAndRecordDateOrderByCreatedAtDesc(userId, date)
                .stream()
                .map(SymptomService::toResponse)
                .toList();

        PredictionSummaryDto prediction = periodService.getPredictionSummary(userId);
        boolean isPredicted = prediction.upcomingPeriods() != null && prediction.upcomingPeriods().stream()
                .anyMatch(w -> !date.isBefore(w.predictedStartDate()) && !date.isAfter(w.predictedEndDate()));

        return new DateDetailDto(date, isPredicted, periods, symptoms);
    }
}
