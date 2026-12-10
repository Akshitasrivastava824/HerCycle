package com.hercycle.repository;

import com.hercycle.entity.DailySymptomRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailySymptomRecordRepository extends JpaRepository<DailySymptomRecord, Long>, JpaSpecificationExecutor<DailySymptomRecord> {

    Page<DailySymptomRecord> findByUserIdOrderByRecordDateDesc(Long userId, Pageable pageable);

    List<DailySymptomRecord> findByUserIdAndRecordDateOrderByCreatedAtDesc(Long userId, LocalDate recordDate);

    List<DailySymptomRecord> findByUserIdAndRecordDateBetweenOrderByRecordDateAsc(Long userId, LocalDate startDate, LocalDate endDate);

    List<DailySymptomRecord> findByUserIdOrderByRecordDateDesc(Long userId);

    Optional<DailySymptomRecord> findByIdAndUserId(Long id, Long userId);
}
