package com.hercycle.repository;

import com.hercycle.entity.CycleHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CycleHistoryRepository extends JpaRepository<CycleHistory, Long> {
    List<CycleHistory> findByUserIdOrderByCycleStartDateDesc(Long userId);
    Optional<CycleHistory> findByPeriodRecordId(Long periodRecordId);
    void deleteByPeriodRecordId(Long periodRecordId);
}
