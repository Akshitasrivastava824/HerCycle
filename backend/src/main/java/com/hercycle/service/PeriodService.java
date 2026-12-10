package com.hercycle.service;

import com.hercycle.dto.*;
import com.hercycle.entity.*;
import com.hercycle.exception.BadRequestException;
import com.hercycle.exception.ResourceNotFoundException;
import com.hercycle.repository.CycleHistoryRepository;
import com.hercycle.repository.DailySymptomRecordRepository;
import com.hercycle.repository.PeriodRecordRepository;
import com.hercycle.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class PeriodService {

    public static final String PREDICTION_DISCLAIMER =
            "Cycle predictions are statistical estimates based on your recorded history and are not a medical diagnosis or guaranteed dates.";

    private final PeriodRecordRepository periodRepository;
    private final CycleHistoryRepository cycleHistoryRepository;
    private final DailySymptomRecordRepository symptomRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    public PeriodService(
            PeriodRecordRepository periodRepository,
            CycleHistoryRepository cycleHistoryRepository,
            DailySymptomRecordRepository symptomRepository,
            UserRepository userRepository,
            ActivityLogService activityLogService) {
        this.periodRepository = periodRepository;
        this.cycleHistoryRepository = cycleHistoryRepository;
        this.symptomRepository = symptomRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }

    public Page<PeriodResponse> getPeriods(Long userId, Pageable pageable) {
        return periodRepository.findByUserIdOrderByStartDateDesc(userId, pageable)
                .map(PeriodService::toResponse);
    }

    public PeriodResponse getPeriodById(Long userId, Long id) {
        PeriodRecord record = periodRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Period record not found"));
        return toResponse(record);
    }

    @Transactional
    public PeriodResponse createPeriod(Long userId, PeriodRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        validatePeriodDates(userId, null, request);

        PeriodRecord record = new PeriodRecord();
        record.setUser(user);
        applyRequestToEntity(record, request);

        record = periodRepository.save(record);
        recalculateUserCycles(user);
        activityLogService.log(user, "PERIOD_CREATED", "Recorded period starting " + record.getStartDate());

        return toResponse(periodRepository.findById(record.getId()).orElse(record));
    }

    @Transactional
    public PeriodResponse updatePeriod(Long userId, Long id, PeriodRequest request) {
        PeriodRecord record = periodRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Period record not found"));

        validatePeriodDates(userId, id, request);
        applyRequestToEntity(record, request);

        record = periodRepository.save(record);
        recalculateUserCycles(record.getUser());
        activityLogService.log(record.getUser(), "PERIOD_UPDATED", "Updated period starting " + record.getStartDate());

        return toResponse(periodRepository.findById(record.getId()).orElse(record));
    }

    @Transactional
    public void deletePeriod(Long userId, Long id) {
        PeriodRecord record = periodRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Period record not found"));

        User user = record.getUser();
        java.time.LocalDate deletedStart = record.getStartDate();
        cycleHistoryRepository.deleteByPeriodRecordId(record.getId());
        periodRepository.delete(record);
        periodRepository.flush();

        recalculateUserCycles(user);
        activityLogService.log(user, "PERIOD_DELETED", "Deleted period starting " + deletedStart);
    }

    @Transactional
    public PeriodResponse overridePredictedDate(Long userId, Long id, ManualPredictionOverrideRequest request) {
        PeriodRecord record = periodRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Period record not found"));

        if (!request.manualPredictedNextStartDate().isAfter(record.getStartDate())) {
            throw new BadRequestException("Predicted next period date must be after the period start date");
        }

        record.setManualPredictedNextStartDate(request.manualPredictedNextStartDate());
        record = periodRepository.save(record);
        syncCycleHistoryForPeriod(record, null, null);

        return toResponse(record);
    }

    public PredictionSummaryDto getPredictionSummary(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<PeriodRecord> periods = periodRepository.findByUserIdOrderByStartDateAsc(userId);
        double avgCycleLength = calculateAverageCycleLength(periods, user.getDefaultCycleLength());
        double avgBleedingDuration = calculateAverageBleedingDuration(periods, user.getDefaultPeriodLength());

        if (periods.isEmpty()) {
            return new PredictionSummaryDto(
                    null,
                    null,
                    null,
                    null,
                    false,
                    avgCycleLength,
                    avgBleedingDuration,
                    null,
                    List.of(),
                    PREDICTION_DISCLAIMER
            );
        }

        PeriodRecord latest = periods.get(periods.size() - 1);
        LocalDate nextStart = latest.getEffectivePredictedNextStartDate();
        if (nextStart == null) {
            nextStart = latest.getStartDate().plusDays(Math.round(avgCycleLength));
        }

        long roundedBleeding = Math.max(1, Math.round(avgBleedingDuration));
        LocalDate nextEnd = nextStart.plusDays(roundedBleeding - 1);

        List<PredictionSummaryDto.PredictedPeriodWindow> upcoming = new ArrayList<>();
        LocalDate cursor = nextStart;
        long cycleStep = Math.max(18, Math.round(avgCycleLength));
        for (int i = 0; i < 6; i++) {
            upcoming.add(new PredictionSummaryDto.PredictedPeriodWindow(
                    cursor,
                    cursor.plusDays(roundedBleeding - 1)
            ));
            cursor = cursor.plusDays(cycleStep);
        }

        LocalDate today = LocalDate.now();
        Integer currentCycleDay = null;
        if (!today.isBefore(latest.getStartDate())) {
            currentCycleDay = (int) ChronoUnit.DAYS.between(latest.getStartDate(), today) + 1;
        }

        return new PredictionSummaryDto(
                latest.getStartDate(),
                latest.getEndDate(),
                nextStart,
                nextEnd,
                latest.getManualPredictedNextStartDate() != null,
                Math.round(avgCycleLength * 10.0) / 10.0,
                Math.round(avgBleedingDuration * 10.0) / 10.0,
                currentCycleDay,
                upcoming,
                PREDICTION_DISCLAIMER
        );
    }

    @Transactional
    public void recalculateUserCycles(User user) {
        List<PeriodRecord> periods = periodRepository.findByUserIdOrderByStartDateAsc(user.getId());
        if (periods.isEmpty()) {
            return;
        }

        for (int i = 0; i < periods.size(); i++) {
            PeriodRecord current = periods.get(i);
            if (current.getEndDate() != null) {
                int days = (int) ChronoUnit.DAYS.between(current.getStartDate(), current.getEndDate()) + 1;
                current.setBleedingDurationDays(days);
            }
            if (i > 0) {
                PeriodRecord prev = periods.get(i - 1);
                int cycleLen = (int) ChronoUnit.DAYS.between(prev.getStartDate(), current.getStartDate());
                current.setCycleLengthDays(cycleLen);
            } else {
                current.setCycleLengthDays(null);
            }
        }

        double avgCycleLength = calculateAverageCycleLength(periods, user.getDefaultCycleLength());
        long roundedCycle = Math.max(18, Math.round(avgCycleLength));

        for (int i = 0; i < periods.size(); i++) {
            PeriodRecord current = periods.get(i);
            current.setPredictedNextStartDate(current.getStartDate().plusDays(roundedCycle));
            periodRepository.save(current);

            LocalDate cycleEnd = (i + 1 < periods.size())
                    ? periods.get(i + 1).getStartDate().minusDays(1)
                    : null;
            syncCycleHistoryForPeriod(current, i + 1, cycleEnd);
        }
    }

    private void syncCycleHistoryForPeriod(PeriodRecord period, Integer cycleNumber, LocalDate cycleEndDate) {
        CycleHistory history = cycleHistoryRepository.findByPeriodRecordId(period.getId())
                .orElseGet(CycleHistory::new);

        history.setUser(period.getUser());
        history.setPeriodRecord(period);
        if (cycleNumber != null) {
            history.setCycleNumber(cycleNumber);
        } else if (history.getCycleNumber() == null) {
            history.setCycleNumber(1);
        }
        history.setCycleStartDate(period.getStartDate());
        if (cycleEndDate != null) {
            history.setCycleEndDate(cycleEndDate);
        }
        history.setPeriodEndDate(period.getEndDate());
        history.setCycleLengthDays(period.getCycleLengthDays());
        history.setBleedingDurationDays(period.getBleedingDurationDays());
        history.setPredictedNextStartDate(period.getPredictedNextStartDate());
        history.setManualOverrideDate(period.getManualPredictedNextStartDate());
        history.setNotes(period.getNotes());

        LocalDate symptomSearchEnd = cycleEndDate != null
                ? cycleEndDate
                : (period.getEndDate() != null ? period.getEndDate() : period.getStartDate().plusDays(28));

        List<DailySymptomRecord> symptoms = symptomRepository
                .findByUserIdAndRecordDateBetweenOrderByRecordDateAsc(
                        period.getUser().getId(), period.getStartDate(), symptomSearchEnd);

        PainIntensity maxPain = symptoms.stream()
                .map(DailySymptomRecord::getPainIntensity)
                .max(Comparator.comparingInt(PainIntensity::getSeverityRank))
                .orElse(PainIntensity.NO_PAIN);

        history.setHadPain(maxPain.hasPain() || Boolean.TRUE.equals(period.getExperiencedPainPreviousCycle()));
        history.setMaxPainIntensity(maxPain);

        cycleHistoryRepository.save(history);
    }

    private void validatePeriodDates(Long userId, Long excludeId, PeriodRequest request) {
        LocalDate start = request.startDate();
        LocalDate end = request.endDate();

        if (start.isAfter(LocalDate.now().plusDays(1))) {
            throw new BadRequestException("Period start date cannot be in the future");
        }
        if (end != null) {
            if (end.isBefore(start)) {
                throw new BadRequestException("Period end date cannot be before start date");
            }
            long duration = ChronoUnit.DAYS.between(start, end) + 1;
            if (duration > 30) {
                throw new BadRequestException("Bleeding duration cannot exceed 30 days in a single record");
            }
        }
        if (request.bleedingDurationDays() != null && (request.bleedingDurationDays() < 1 || request.bleedingDurationDays() > 30)) {
            throw new BadRequestException("Bleeding duration must be between 1 and 30 days");
        }

        LocalDate effectiveEnd = end != null ? end : start;
        List<PeriodRecord> overlaps = periodRepository.findOverlappingPeriods(userId, start, effectiveEnd);
        for (PeriodRecord existing : overlaps) {
            if (excludeId != null && existing.getId().equals(excludeId)) {
                continue;
            }
            throw new BadRequestException("This date range overlaps with an existing period record starting on " + existing.getStartDate());
        }
    }

    private void applyRequestToEntity(PeriodRecord record, PeriodRequest request) {
        record.setStartDate(request.startDate());
        record.setEndDate(request.endDate());
        if (request.endDate() != null) {
            record.setBleedingDurationDays((int) ChronoUnit.DAYS.between(request.startDate(), request.endDate()) + 1);
        } else {
            record.setBleedingDurationDays(request.bleedingDurationDays());
        }
        record.setFlowIntensity(request.flowIntensity() != null ? request.flowIntensity() : FlowIntensity.MODERATE);
        record.setExperiencedPainPreviousCycle(Boolean.TRUE.equals(request.experiencedPainPreviousCycle()));
        record.setManualPredictedNextStartDate(request.manualPredictedNextStartDate());
        record.setNotes(request.notes());
    }

    public static double calculateAverageCycleLength(List<PeriodRecord> periods, Integer defaultCycleLength) {
        List<Integer> lengths = periods.stream()
                .map(PeriodRecord::getCycleLengthDays)
                .filter(len -> len != null && len >= 15 && len <= 90)
                .toList();
        if (lengths.isEmpty()) {
            return defaultCycleLength != null ? defaultCycleLength : 28.0;
        }
        return lengths.stream().mapToInt(Integer::intValue).average().orElse(28.0);
    }

    public static double calculateAverageBleedingDuration(List<PeriodRecord> periods, Integer defaultPeriodLength) {
        List<Integer> durations = periods.stream()
                .map(PeriodRecord::getBleedingDurationDays)
                .filter(d -> d != null && d >= 1 && d <= 30)
                .toList();
        if (durations.isEmpty()) {
            return defaultPeriodLength != null ? defaultPeriodLength : 5.0;
        }
        return durations.stream().mapToInt(Integer::intValue).average().orElse(5.0);
    }

    public static PeriodResponse toResponse(PeriodRecord record) {
        return new PeriodResponse(
                record.getId(),
                record.getStartDate(),
                record.getEndDate(),
                record.getBleedingDurationDays(),
                record.getCycleLengthDays(),
                record.getFlowIntensity(),
                record.getExperiencedPainPreviousCycle(),
                record.getPredictedNextStartDate(),
                record.getManualPredictedNextStartDate(),
                record.getEffectivePredictedNextStartDate(),
                record.getNotes(),
                record.getCreatedAt(),
                record.getUpdatedAt()
        );
    }
}
