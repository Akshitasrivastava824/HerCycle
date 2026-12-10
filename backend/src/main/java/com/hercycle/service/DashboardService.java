package com.hercycle.service;

import com.hercycle.dto.DashboardDto;
import com.hercycle.dto.PeriodResponse;
import com.hercycle.dto.PredictionSummaryDto;
import com.hercycle.entity.DailySymptomRecord;
import com.hercycle.entity.PeriodRecord;
import com.hercycle.entity.User;
import com.hercycle.exception.ResourceNotFoundException;
import com.hercycle.repository.DailySymptomRecordRepository;
import com.hercycle.repository.PeriodRecordRepository;
import com.hercycle.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final PeriodRecordRepository periodRepository;
    private final DailySymptomRecordRepository symptomRepository;
    private final PeriodService periodService;

    public DashboardService(
            UserRepository userRepository,
            PeriodRecordRepository periodRepository,
            DailySymptomRecordRepository symptomRepository,
            PeriodService periodService) {
        this.userRepository = userRepository;
        this.periodRepository = periodRepository;
        this.symptomRepository = symptomRepository;
        this.periodService = periodService;
    }

    public DashboardDto getDashboard(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        PredictionSummaryDto prediction = periodService.getPredictionSummary(userId);
        List<PeriodRecord> allPeriodsDesc = periodRepository.findByUserIdOrderByStartDateDesc(userId);
        List<PeriodResponse> monthlyHistory = allPeriodsDesc.stream()
                .limit(6)
                .map(PeriodService::toResponse)
                .toList();

        String cyclePhase = determineCyclePhase(prediction);

        List<DashboardDto.ActivityItem> activity = new ArrayList<>();
        allPeriodsDesc.stream().limit(5).forEach(p -> activity.add(new DashboardDto.ActivityItem(
                "PERIOD",
                p.getStartDate(),
                "Period logged",
                p.getEndDate() != null
                        ? p.getStartDate() + " to " + p.getEndDate() + " (" + p.getBleedingDurationDays() + " days)"
                        : "Started " + p.getStartDate()
        )));

        List<DailySymptomRecord> recentSymptoms = symptomRepository.findByUserIdOrderByRecordDateDesc(userId);
        recentSymptoms.stream().limit(5).forEach(s -> activity.add(new DashboardDto.ActivityItem(
                "SYMPTOM",
                s.getRecordDate(),
                "Symptoms: " + s.getPainIntensity().getDisplayName(),
                s.getSymptoms().isEmpty() ? "Daily check-in" : s.getSymptoms().size() + " symptom(s) recorded"
        )));

        activity.sort(Comparator.comparing(DashboardDto.ActivityItem::date).reversed());
        List<DashboardDto.ActivityItem> topActivity = activity.stream().limit(8).toList();

        return new DashboardDto(
                user.getFullName(),
                prediction.lastPeriodStartDate(),
                prediction.nextPredictedPeriodStartDate(),
                prediction.averageCycleLengthDays(),
                prediction.averageBleedingDurationDays(),
                prediction.currentCycleDay(),
                cyclePhase,
                monthlyHistory,
                topActivity,
                prediction.upcomingPeriods(),
                PeriodService.PREDICTION_DISCLAIMER
        );
    }

    private String determineCyclePhase(PredictionSummaryDto prediction) {
        if (prediction.currentCycleDay() == null) {
            return "Log your first period to view cycle phase";
        }
        int day = prediction.currentCycleDay();
        double avgBleed = prediction.averageBleedingDurationDays();
        double avgCycle = prediction.averageCycleLengthDays();

        if (day <= Math.max(1, Math.round(avgBleed))) {
            return "Menstrual Phase";
        }
        if (day < Math.round(avgCycle) - 14) {
            return "Follicular Phase";
        }
        if (day <= Math.round(avgCycle) - 12) {
            return "Ovulation Window";
        }
        if (day <= Math.round(avgCycle)) {
            return "Luteal Phase";
        }
        return "Cycle Day " + day + " (Period expected soon)";
    }
}
