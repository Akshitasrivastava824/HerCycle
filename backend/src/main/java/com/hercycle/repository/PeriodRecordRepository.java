package com.hercycle.repository;

import com.hercycle.entity.PeriodRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PeriodRecordRepository extends JpaRepository<PeriodRecord, Long>, JpaSpecificationExecutor<PeriodRecord> {

    Page<PeriodRecord> findByUserIdOrderByStartDateDesc(Long userId, Pageable pageable);

    List<PeriodRecord> findByUserIdOrderByStartDateAsc(Long userId);

    List<PeriodRecord> findByUserIdOrderByStartDateDesc(Long userId);

    Optional<PeriodRecord> findByIdAndUserId(Long id, Long userId);

    Optional<PeriodRecord> findTopByUserIdOrderByStartDateDesc(Long userId);

    @Query("SELECT p FROM PeriodRecord p WHERE p.user.id = :userId AND p.startDate <= :endDate AND (p.endDate >= :startDate OR (p.endDate IS NULL AND p.startDate >= :startDate)) ORDER BY p.startDate ASC")
    List<PeriodRecord> findOverlappingPeriods(@Param("userId") Long userId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT p FROM PeriodRecord p WHERE p.user.id = :userId AND p.startDate >= :startDate AND p.startDate <= :endDate ORDER BY p.startDate ASC")
    List<PeriodRecord> findByUserIdAndStartDateBetweenOrderByStartDateAsc(@Param("userId") Long userId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
