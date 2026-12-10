package com.hercycle.service;

import com.hercycle.dto.*;
import com.hercycle.entity.*;
import com.hercycle.repository.DailySymptomRecordRepository;
import com.hercycle.repository.PeriodRecordRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class SearchService {

    private final PeriodRecordRepository periodRepository;
    private final DailySymptomRecordRepository symptomRepository;

    public SearchService(PeriodRecordRepository periodRepository,
                         DailySymptomRecordRepository symptomRepository) {
        this.periodRepository = periodRepository;
        this.symptomRepository = symptomRepository;
    }

    public SearchResultsDto searchRecords(
            Long userId,
            Integer month,
            Integer year,
            LocalDate specificDate,
            LocalDate startDate,
            LocalDate endDate,
            PainIntensity painIntensity,
            SymptomType symptom,
            Boolean hasPain,
            Integer lastMonths,
            String recordType,
            Pageable pageable) {

        DateWindow window = resolveDateWindow(month, year, specificDate, startDate, endDate, lastMonths);

        boolean includePeriods = recordType == null || "ALL".equalsIgnoreCase(recordType) || "PERIODS".equalsIgnoreCase(recordType);
        boolean includeSymptoms = recordType == null || "ALL".equalsIgnoreCase(recordType) || "SYMPTOMS".equalsIgnoreCase(recordType);

        Page<PeriodResponse> periodPage = Page.empty(pageable);
        Page<SymptomResponse> symptomPage = Page.empty(pageable);

        if (includePeriods) {
            Specification<PeriodRecord> periodSpec = buildPeriodSpec(userId, window, painIntensity, symptom, hasPain);
            periodPage = periodRepository.findAll(periodSpec, pageable).map(PeriodService::toResponse);
        }

        if (includeSymptoms) {
            Specification<DailySymptomRecord> symptomSpec = buildSymptomSpec(userId, window, painIntensity, symptom, hasPain);
            symptomPage = symptomRepository.findAll(symptomSpec, pageable).map(SymptomService::toResponse);
        }

        return new SearchResultsDto(
                periodPage,
                symptomPage,
                periodPage.getTotalElements(),
                symptomPage.getTotalElements()
        );
    }

    public MonthComparisonDto compareMonths(Long userId, int year1, int month1, int year2, int month2) {
        MonthComparisonDto.MonthStats stats1 = buildMonthStats(userId, year1, month1);
        MonthComparisonDto.MonthStats stats2 = buildMonthStats(userId, year2, month2);

        double painDiff = stats2.painDaysCount() - stats1.painDaysCount();
        double bleedingDiff = Math.round((stats2.averageBleedingDuration() - stats1.averageBleedingDuration()) * 10.0) / 10.0;

        return new MonthComparisonDto(stats1, stats2, painDiff, bleedingDiff);
    }

    private MonthComparisonDto.MonthStats buildMonthStats(Long userId, int year, int month) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<PeriodRecord> periods = periodRepository.findOverlappingPeriods(userId, start, end);
        List<DailySymptomRecord> symptoms = symptomRepository.findByUserIdAndRecordDateBetweenOrderByRecordDateAsc(userId, start, end);

        double avgBleeding = periods.stream()
                .map(PeriodRecord::getBleedingDurationDays)
                .filter(Objects::nonNull)
                .mapToInt(Integer::intValue)
                .average()
                .orElse(0.0);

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

        PainIntensity highest = symptoms.stream()
                .map(DailySymptomRecord::getPainIntensity)
                .max(Comparator.comparingInt(PainIntensity::getSeverityRank))
                .orElse(PainIntensity.NO_PAIN);

        Map<String, Long> painCounts = new LinkedHashMap<>();
        for (PainIntensity p : PainIntensity.values()) {
            long c = symptoms.stream().filter(s -> s.getPainIntensity() == p).count();
            if (c > 0) painCounts.put(p.getDisplayName(), c);
        }

        Map<String, Long> symptomCounts = new LinkedHashMap<>();
        for (DailySymptomRecord rec : symptoms) {
            for (SymptomType st : rec.getSymptoms()) {
                symptomCounts.merge(st.getDisplayName(), 1L, Long::sum);
            }
        }

        String label = ym.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH) + " " + year;
        return new MonthComparisonDto.MonthStats(
                year,
                month,
                label,
                periods.size(),
                Math.round(avgBleeding * 10.0) / 10.0,
                symptoms.size(),
                painDays,
                noPainDays,
                highest.getDisplayName(),
                painCounts,
                symptomCounts
        );
    }

    private Specification<PeriodRecord> buildPeriodSpec(
            Long userId,
            DateWindow window,
            PainIntensity painIntensity,
            SymptomType symptom,
            Boolean hasPain) {

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (window.start != null && window.end != null) {
                Predicate startsInWindow = cb.between(root.get("startDate"), window.start, window.end);
                Predicate overlapsWindow = cb.and(
                        cb.lessThanOrEqualTo(root.get("startDate"), window.end),
                        cb.greaterThanOrEqualTo(root.get("endDate"), window.start)
                );
                predicates.add(cb.or(startsInWindow, overlapsWindow));
            } else if (window.start != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("startDate"), window.start));
            } else if (window.end != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("startDate"), window.end));
            }

            // If pain or symptom filters are active, match periods that have matching symptom records during their window
            if (painIntensity != null || symptom != null || hasPain != null) {
                Subquery<Long> sub = query.subquery(Long.class);
                Root<DailySymptomRecord> symRoot = sub.from(DailySymptomRecord.class);
                sub.select(cb.literal(1L));

                List<Predicate> subPreds = new ArrayList<>();
                subPreds.add(cb.equal(symRoot.get("user").get("id"), userId));
                subPreds.add(cb.greaterThanOrEqualTo(symRoot.<LocalDate>get("recordDate"), root.<LocalDate>get("startDate")));
                subPreds.add(cb.lessThanOrEqualTo(
                        symRoot.<LocalDate>get("recordDate"),
                        cb.coalesce(root.<LocalDate>get("endDate"), root.<LocalDate>get("startDate"))
                ));

                if (painIntensity != null) {
                    subPreds.add(cb.equal(symRoot.get("painIntensity"), painIntensity));
                }
                if (Boolean.TRUE.equals(hasPain)) {
                    subPreds.add(cb.notEqual(symRoot.get("painIntensity"), PainIntensity.NO_PAIN));
                } else if (Boolean.FALSE.equals(hasPain)) {
                    subPreds.add(cb.equal(symRoot.get("painIntensity"), PainIntensity.NO_PAIN));
                }
                if (symptom != null) {
                    Join<DailySymptomRecord, SymptomType> symJoin = symRoot.join("symptoms");
                    subPreds.add(cb.equal(symJoin, symptom));
                }

                sub.where(subPreds.toArray(new Predicate[0]));
                predicates.add(cb.exists(sub));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Specification<DailySymptomRecord> buildSymptomSpec(
            Long userId,
            DateWindow window,
            PainIntensity painIntensity,
            SymptomType symptom,
            Boolean hasPain) {

        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (window.start != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("recordDate"), window.start));
            }
            if (window.end != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("recordDate"), window.end));
            }
            if (painIntensity != null) {
                predicates.add(cb.equal(root.get("painIntensity"), painIntensity));
            }
            if (Boolean.TRUE.equals(hasPain)) {
                predicates.add(cb.notEqual(root.get("painIntensity"), PainIntensity.NO_PAIN));
            } else if (Boolean.FALSE.equals(hasPain)) {
                predicates.add(cb.equal(root.get("painIntensity"), PainIntensity.NO_PAIN));
            }
            if (symptom != null) {
                Join<DailySymptomRecord, SymptomType> symJoin = root.join("symptoms");
                predicates.add(cb.equal(symJoin, symptom));
                query.distinct(true);
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private DateWindow resolveDateWindow(
            Integer month,
            Integer year,
            LocalDate specificDate,
            LocalDate startDate,
            LocalDate endDate,
            Integer lastMonths) {

        if (specificDate != null) {
            return new DateWindow(specificDate, specificDate);
        }
        if (startDate != null || endDate != null) {
            return new DateWindow(startDate, endDate);
        }
        if (lastMonths != null && lastMonths > 0) {
            LocalDate today = LocalDate.now();
            return new DateWindow(today.minusMonths(lastMonths), today);
        }
        if (year != null && month != null) {
            YearMonth ym = YearMonth.of(year, month);
            return new DateWindow(ym.atDay(1), ym.atEndOfMonth());
        }
        if (year != null) {
            return new DateWindow(LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31));
        }
        if (month != null) {
            YearMonth ym = YearMonth.of(LocalDate.now().getYear(), month);
            return new DateWindow(ym.atDay(1), ym.atEndOfMonth());
        }
        return new DateWindow(null, null);
    }

    private record DateWindow(LocalDate start, LocalDate end) {}
}
