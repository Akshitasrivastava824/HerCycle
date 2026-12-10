package com.hercycle.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

/**
 * Represents a menstrual period record belonging to a specific user.
 */
@Entity
@Table(name = "period_records", indexes = {
    @Index(name = "idx_period_user_start", columnList = "user_id, start_date"),
    @Index(name = "idx_period_user_end", columnList = "user_id, end_date")
})
public class PeriodRecord extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_period_user"))
    private User user;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "bleeding_duration_days")
    private Integer bleedingDurationDays;

    @Column(name = "cycle_length_days")
    private Integer cycleLengthDays;

    @Enumerated(EnumType.STRING)
    @Column(name = "flow_intensity", length = 20)
    private FlowIntensity flowIntensity = FlowIntensity.MODERATE;

    @Column(name = "experienced_pain_previous_cycle", nullable = false)
    private Boolean experiencedPainPreviousCycle = false;

    @Column(name = "predicted_next_start_date")
    private LocalDate predictedNextStartDate;

    @Column(name = "manual_predicted_next_start_date")
    private LocalDate manualPredictedNextStartDate;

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

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public Integer getBleedingDurationDays() {
        return bleedingDurationDays;
    }

    public void setBleedingDurationDays(Integer bleedingDurationDays) {
        this.bleedingDurationDays = bleedingDurationDays;
    }

    public Integer getCycleLengthDays() {
        return cycleLengthDays;
    }

    public void setCycleLengthDays(Integer cycleLengthDays) {
        this.cycleLengthDays = cycleLengthDays;
    }

    public FlowIntensity getFlowIntensity() {
        return flowIntensity;
    }

    public void setFlowIntensity(FlowIntensity flowIntensity) {
        this.flowIntensity = flowIntensity;
    }

    public Boolean getExperiencedPainPreviousCycle() {
        return experiencedPainPreviousCycle;
    }

    public void setExperiencedPainPreviousCycle(Boolean experiencedPainPreviousCycle) {
        this.experiencedPainPreviousCycle = experiencedPainPreviousCycle;
    }

    public LocalDate getPredictedNextStartDate() {
        return predictedNextStartDate;
    }

    public void setPredictedNextStartDate(LocalDate predictedNextStartDate) {
        this.predictedNextStartDate = predictedNextStartDate;
    }

    public LocalDate getManualPredictedNextStartDate() {
        return manualPredictedNextStartDate;
    }

    public void setManualPredictedNextStartDate(LocalDate manualPredictedNextStartDate) {
        this.manualPredictedNextStartDate = manualPredictedNextStartDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    /**
     * Returns the effective predicted next start date, preferring any manual override.
     */
    public LocalDate getEffectivePredictedNextStartDate() {
        return manualPredictedNextStartDate != null ? manualPredictedNextStartDate : predictedNextStartDate;
    }
}
