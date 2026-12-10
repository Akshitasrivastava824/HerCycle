package com.hercycle.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

/**
 * Aggregated cycle history entry linked to a PeriodRecord for fast longitudinal queries and analytics.
 */
@Entity
@Table(name = "cycle_histories", indexes = {
    @Index(name = "idx_cycle_user_start", columnList = "user_id, cycle_start_date"),
    @Index(name = "idx_cycle_period_record", columnList = "period_record_id", unique = true)
})
public class CycleHistory extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_cycle_user"))
    private User user;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "period_record_id", unique = true, foreignKey = @ForeignKey(name = "fk_cycle_period"))
    private PeriodRecord periodRecord;

    @Column(name = "cycle_number", nullable = false)
    private Integer cycleNumber;

    @Column(name = "cycle_start_date", nullable = false)
    private LocalDate cycleStartDate;

    @Column(name = "cycle_end_date")
    private LocalDate cycleEndDate;

    @Column(name = "period_end_date")
    private LocalDate periodEndDate;

    @Column(name = "cycle_length_days")
    private Integer cycleLengthDays;

    @Column(name = "bleeding_duration_days")
    private Integer bleedingDurationDays;

    @Column(name = "predicted_next_start_date")
    private LocalDate predictedNextStartDate;

    @Column(name = "manual_override_date")
    private LocalDate manualOverrideDate;

    @Column(name = "had_pain", nullable = false)
    private Boolean hadPain = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "max_pain_intensity", length = 30)
    private PainIntensity maxPainIntensity = PainIntensity.NO_PAIN;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public PeriodRecord getPeriodRecord() {
        return periodRecord;
    }

    public void setPeriodRecord(PeriodRecord periodRecord) {
        this.periodRecord = periodRecord;
    }

    public Integer getCycleNumber() {
        return cycleNumber;
    }

    public void setCycleNumber(Integer cycleNumber) {
        this.cycleNumber = cycleNumber;
    }

    public LocalDate getCycleStartDate() {
        return cycleStartDate;
    }

    public void setCycleStartDate(LocalDate cycleStartDate) {
        this.cycleStartDate = cycleStartDate;
    }

    public LocalDate getCycleEndDate() {
        return cycleEndDate;
    }

    public void setCycleEndDate(LocalDate cycleEndDate) {
        this.cycleEndDate = cycleEndDate;
    }

    public LocalDate getPeriodEndDate() {
        return periodEndDate;
    }

    public void setPeriodEndDate(LocalDate periodEndDate) {
        this.periodEndDate = periodEndDate;
    }

    public Integer getCycleLengthDays() {
        return cycleLengthDays;
    }

    public void setCycleLengthDays(Integer cycleLengthDays) {
        this.cycleLengthDays = cycleLengthDays;
    }

    public Integer getBleedingDurationDays() {
        return bleedingDurationDays;
    }

    public void setBleedingDurationDays(Integer bleedingDurationDays) {
        this.bleedingDurationDays = bleedingDurationDays;
    }

    public LocalDate getPredictedNextStartDate() {
        return predictedNextStartDate;
    }

    public void setPredictedNextStartDate(LocalDate predictedNextStartDate) {
        this.predictedNextStartDate = predictedNextStartDate;
    }

    public LocalDate getManualOverrideDate() {
        return manualOverrideDate;
    }

    public void setManualOverrideDate(LocalDate manualOverrideDate) {
        this.manualOverrideDate = manualOverrideDate;
    }

    public Boolean getHadPain() {
        return hadPain;
    }

    public void setHadPain(Boolean hadPain) {
        this.hadPain = hadPain;
    }

    public PainIntensity getMaxPainIntensity() {
        return maxPainIntensity;
    }

    public void setMaxPainIntensity(PainIntensity maxPainIntensity) {
        this.maxPainIntensity = maxPainIntensity;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
