package com.hercycle.service;

import com.hercycle.dto.SymptomRequest;
import com.hercycle.dto.SymptomResponse;
import com.hercycle.entity.DailySymptomRecord;
import com.hercycle.entity.PeriodRecord;
import com.hercycle.entity.User;
import com.hercycle.exception.BadRequestException;
import com.hercycle.exception.ResourceNotFoundException;
import com.hercycle.repository.DailySymptomRecordRepository;
import com.hercycle.repository.PeriodRecordRepository;
import com.hercycle.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;

@Service
public class SymptomService {

    private final DailySymptomRecordRepository symptomRepository;
    private final PeriodRecordRepository periodRepository;
    private final UserRepository userRepository;
    private final PeriodService periodService;
    private final ActivityLogService activityLogService;

    public SymptomService(
            DailySymptomRecordRepository symptomRepository,
            PeriodRecordRepository periodRepository,
            UserRepository userRepository,
            PeriodService periodService,
            ActivityLogService activityLogService) {
        this.symptomRepository = symptomRepository;
        this.periodRepository = periodRepository;
        this.userRepository = userRepository;
        this.periodService = periodService;
        this.activityLogService = activityLogService;
    }

    public Page<SymptomResponse> getSymptoms(Long userId, Pageable pageable) {
        return symptomRepository.findByUserIdOrderByRecordDateDesc(userId, pageable)
                .map(SymptomService::toResponse);
    }

    public List<SymptomResponse> getSymptomsByDate(Long userId, LocalDate date) {
        return symptomRepository.findByUserIdAndRecordDateOrderByCreatedAtDesc(userId, date)
                .stream()
                .map(SymptomService::toResponse)
                .toList();
    }

    @Transactional
    public SymptomResponse createSymptom(Long userId, SymptomRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        validateSymptomDates(request);

        DailySymptomRecord record = new DailySymptomRecord();
        record.setUser(user);
        applyRequest(userId, record, request);

        record = symptomRepository.save(record);
        periodService.recalculateUserCycles(user);
        activityLogService.log(user, "SYMPTOM_CREATED", "Logged symptoms for " + record.getRecordDate());

        return toResponse(record);
    }

    @Transactional
    public SymptomResponse updateSymptom(Long userId, Long id, SymptomRequest request) {
        DailySymptomRecord record = symptomRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Symptom record not found"));

        validateSymptomDates(request);
        applyRequest(userId, record, request);

        record = symptomRepository.save(record);
        periodService.recalculateUserCycles(record.getUser());
        activityLogService.log(record.getUser(), "SYMPTOM_UPDATED", "Updated symptoms for " + record.getRecordDate());

        return toResponse(record);
    }

    @Transactional
    public void deleteSymptom(Long userId, Long id) {
        DailySymptomRecord record = symptomRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Symptom record not found"));
        User user = record.getUser();
        LocalDate recDate = record.getRecordDate();
        symptomRepository.delete(record);
        symptomRepository.flush();
        periodService.recalculateUserCycles(user);
        activityLogService.log(user, "SYMPTOM_DELETED", "Deleted symptoms for " + recDate);
    }

    private void validateSymptomDates(SymptomRequest request) {
        if (request.recordDate().isAfter(LocalDate.now().plusDays(1))) {
            throw new BadRequestException("Symptom record date cannot be in the future");
        }
        if (request.painStartDate() != null && request.painEndDate() != null
                && request.painEndDate().isBefore(request.painStartDate())) {
            throw new BadRequestException("Pain end date cannot be before pain start date");
        }
    }

    private void applyRequest(Long userId, DailySymptomRecord record, SymptomRequest request) {
        record.setRecordDate(request.recordDate());
        record.setPainIntensity(request.painIntensity());
        record.setSymptoms(request.symptoms() != null ? new HashSet<>(request.symptoms()) : new HashSet<>());
        record.setPainStartDate(request.painStartDate());
        record.setPainEndDate(request.painEndDate());
        record.setPainBeforePeriod(Boolean.TRUE.equals(request.painBeforePeriod()));
        record.setPainDuringPeriod(Boolean.TRUE.equals(request.painDuringPeriod()));
        record.setPainAfterPeriod(Boolean.TRUE.equals(request.painAfterPeriod()));
        record.setExperiencedPainPreviousCycle(Boolean.TRUE.equals(request.experiencedPainPreviousCycle()));
        record.setOtherSymptomText(request.otherSymptomText());
        record.setNotes(request.notes());

        if (request.periodRecordId() != null) {
            PeriodRecord period = periodRepository.findByIdAndUserId(request.periodRecordId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Linked period record not found"));
            record.setPeriodRecord(period);
        } else {
            record.setPeriodRecord(null);
        }
    }

    public static SymptomResponse toResponse(DailySymptomRecord record) {
        return new SymptomResponse(
                record.getId(),
                record.getRecordDate(),
                record.getPainIntensity(),
                record.getPainIntensity().getDisplayName(),
                record.getSymptoms(),
                record.getPainStartDate(),
                record.getPainEndDate(),
                record.getPainBeforePeriod(),
                record.getPainDuringPeriod(),
                record.getPainAfterPeriod(),
                record.getExperiencedPainPreviousCycle(),
                record.getPeriodRecord() != null ? record.getPeriodRecord().getId() : null,
                record.getOtherSymptomText(),
                record.getNotes(),
                record.getCreatedAt(),
                record.getUpdatedAt()
        );
    }
}
