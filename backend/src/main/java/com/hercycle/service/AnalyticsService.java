package com.hercycle.service;

import com.hercycle.dto.MonthlyAnalyticsDto;
import com.hercycle.dto.YearlyAnalyticsDto;
import com.hercycle.entity.DailySymptomRecord;
import com.hercycle.entity.PainIntensity;
import com.hercycle.entity.PeriodRecord;
import com.hercycle.entity.SymptomType;
import com.hercycle.repository.DailySymptomRecordRepository;
import com.hercycle.repository.PeriodRecordRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class AnalyticsService {

    private final PeriodRecordRepository periodRepository;
    private final DailySymptomRecordRepository symptomRepository;

    public AnalyticsService(PeriodRecordRepository periodRepository,
                            DailySymptomRecordRepository symptomRepository) {
        this.periodRepository = periodRepository;
        this.symptomRepository = symptomRepository;
    }

    public MonthlyAnalyticsDto getMonthlyAnalytics(Long userId, int year, int month) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<PeriodRecord> periods = periodRepository.findOverlappingPeriods(userId, start, end);
        List<DailySymptomRecord> symptoms = symptomRepository.findByUserIdAndRecordDateBetweenOrderByRecordDateAsc(userId, start, end);

        PeriodRecord primaryPeriod = periods.isEmpty() ? null : periods.get(0);

        Map<String, Long> painBreakdown = new LinkedHashMap<>();
        for (PainIntensity p : PainIntensity.values()) {
            painBreakdown.put(p.getDisplayName(), symptoms.stream().filter(s -> s.getPainIntensity() == p).count());
        }

        Map<String, Long> symptomFreq = new LinkedHashMap<>();
        Set<String> symptomsRecorded = new LinkedHashSet<>();
        for (DailySymptomRecord rec : symptoms) {
            for (SymptomType st : rec.getSymptoms()) {
                symptomsRecorded.add(st.getDisplayName());
                symptomFreq.merge(st.getDisplayName(), 1L, Long::sum);
            }
        }

        long painDays = symptoms.stream()
                .filter(s -> s.getPainIntensity() != PainIntensity.NO_PAIN)
                .map(DailySymptomRecord::getRecordDate)
                .distinct()
                .count();

        long noPainDays = symptoms.stream()
                .filter(s -> s.getPainIntensity() == PainIntensity.NO_PAIN)
                .map(DailySymptomRecord::getRecordDate)
                .distinct()
                .count();

        String dominantPain = symptoms.stream()
                .map(DailySymptomRecord::getPainIntensity)
                .max(Comparator.comparingInt(PainIntensity::getSeverityRank))
                .map(PainIntensity::getDisplayName)
                .orElse(PainIntensity.NO_PAIN.getDisplayName());

        // Previous month comparison
        YearMonth prevYm = ym.minusMonths(1);
        List<PeriodRecord> prevPeriods = periodRepository.findOverlappingPeriods(userId, prevYm.atDay(1), prevYm.atEndOfMonth());
        List<DailySymptomRecord> prevSymptoms = symptomRepository.findByUserIdAndRecordDateBetweenOrderByRecordDateAsc(
                userId, prevYm.atDay(1), prevYm.atEndOfMonth());

        PeriodRecord prevPeriod = prevPeriods.isEmpty() ? null : prevPeriods.get(0);
        long prevPainDays = prevSymptoms.stream()
                .filter(s -> s.getPainIntensity() != PainIntensity.NO_PAIN)
                .map(DailySymptomRecord::getRecordDate)
                .distinct()
                .count();

        Integer currentCycleLen = primaryPeriod != null ? primaryPeriod.getCycleLengthDays() : null;
        Integer currentBleedLen = primaryPeriod != null ? primaryPeriod.getBleedingDurationDays() : null;
        Integer prevCycleLen = prevPeriod != null ? prevPeriod.getCycleLengthDays() : null;
        Integer prevBleedLen = prevPeriod != null ? prevPeriod.getBleedingDurationDays() : null;

        MonthlyAnalyticsDto.PreviousMonthComparison comparison = new MonthlyAnalyticsDto.PreviousMonthComparison(
                prevYm.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH) + " " + prevYm.getYear(),
                prevCycleLen,
                prevBleedLen,
                prevPainDays,
                (currentCycleLen != null && prevCycleLen != null) ? (currentCycleLen - prevCycleLen) : null,
                (currentBleedLen != null && prevBleedLen != null) ? (currentBleedLen - prevBleedLen) : null,
                painDays - prevPainDays
        );

        String monthLabel = ym.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH) + " " + year;

        return new MonthlyAnalyticsDto(
                year,
                month,
                monthLabel,
                primaryPeriod != null ? primaryPeriod.getStartDate() : null,
                primaryPeriod != null ? primaryPeriod.getEndDate() : null,
                currentCycleLen,
                currentBleedLen,
                dominantPain,
                painDays,
                noPainDays,
                new ArrayList<>(symptomsRecorded),
                symptomFreq,
                painBreakdown,
                comparison
        );
    }

    public YearlyAnalyticsDto getYearlyAnalytics(Long userId, int year) {
        LocalDate yearStart = LocalDate.of(year, 1, 1);
        LocalDate yearEnd = LocalDate.of(year, 12, 31);

        List<PeriodRecord> periods = periodRepository.findByUserIdAndStartDateBetweenOrderByStartDateAsc(userId, yearStart, yearEnd);
        List<DailySymptomRecord> symptoms = symptomRepository.findByUserIdAndRecordDateBetweenOrderByRecordDateAsc(userId, yearStart, yearEnd);

        double avgCycleLength = periods.stream()
                .map(PeriodRecord::getCycleLengthDays)
                .filter(Objects::nonNull)
                .mapToInt(Integer::intValue)
                .average()
                .orElse(0.0);

        double avgBleeding = periods.stream()
                .map(PeriodRecord::getBleedingDurationDays)
                .filter(Objects::nonNull)
                .mapToInt(Integer::intValue)
                .average()
                .orElse(0.0);

        long totalPainDays = symptoms.stream()
                .filter(s -> s.getPainIntensity() != PainIntensity.NO_PAIN)
                .map(DailySymptomRecord::getRecordDate)
                .distinct()
                .count();

        Map<SymptomType, Long> symCounts = new EnumMap<>(SymptomType.class);
        for (DailySymptomRecord rec : symptoms) {
            for (SymptomType st : rec.getSymptoms()) {
                symCounts.merge(st, 1L, Long::sum);
            }
        }

        List<YearlyAnalyticsDto.SymptomCount> topSymptoms = symCounts.entrySet().stream()
                .sorted(Map.Entry.<SymptomType, Long>comparingByValue().reversed())
                .map(e -> new YearlyAnalyticsDto.SymptomCount(e.getKey().name(), e.getKey().getDisplayName(), e.getValue()))
                .toList();

        List<YearlyAnalyticsDto.MonthlyTrendPoint> monthlyPoints = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            final int monthVal = m;
            List<PeriodRecord> monthPeriods = periods.stream()
                    .filter(p -> p.getStartDate().getMonthValue() == monthVal)
                    .toList();

            List<DailySymptomRecord> monthSymptoms = symptoms.stream()
                    .filter(s -> s.getRecordDate().getMonthValue() == monthVal)
                    .toList();

            Double mAvgCycle = monthPeriods.stream()
                    .map(PeriodRecord::getCycleLengthDays)
                    .filter(Objects::nonNull)
                    .mapToInt(Integer::intValue)
                    .average()
                    .stream().boxed().findFirst().orElse(null);

            Double mAvgBleed = monthPeriods.stream()
                    .map(PeriodRecord::getBleedingDurationDays)
                    .filter(Objects::nonNull)
                    .mapToInt(Integer::intValue)
                    .average()
                    .stream().boxed().findFirst().orElse(null);

            long mPainDays = monthSymptoms.stream()
                    .filter(s -> s.getPainIntensity() != PainIntensity.NO_PAIN)
                    .map(DailySymptomRecord::getRecordDate)
                    .distinct()
                    .count();

            monthlyPoints.add(new YearlyAnalyticsDto.MonthlyTrendPoint(
                    m,
                    Month.of(m).getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                    monthPeriods.size(),
                    mAvgCycle != null ? Math.round(mAvgCycle * 10.0) / 10.0 : null,
                    mAvgBleed != null ? Math.round(mAvgBleed * 10.0) / 10.0 : null,
                    mPainDays,
                    monthSymptoms.size()
            ));
        }

        return new YearlyAnalyticsDto(
                year,
                periods.size(),
                Math.round(avgCycleLength * 10.0) / 10.0,
                Math.round(avgBleeding * 10.0) / 10.0,
                totalPainDays,
                topSymptoms,
                monthlyPoints
        );
    }
}
