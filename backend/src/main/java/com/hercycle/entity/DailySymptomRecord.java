package com.hercycle.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

/**
 * Represents a daily pain and symptom tracking entry for a specific user.
 */
@Entity
@Table(name = "daily_symptom_records", indexes = {
    @Index(name = "idx_symptom_user_date", columnList = "user_id, record_date"),
    @Index(name = "idx_symptom_user_pain", columnList = "user_id, pain_intensity")
})
public class DailySymptomRecord extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_symptom_user"))
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "period_record_id", foreignKey = @ForeignKey(name = "fk_symptom_period"))
    private PeriodRecord periodRecord;

    @Column(name = "record_date", nullable = false)
    private LocalDate recordDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "pain_intensity", nullable = false, length = 30)
    private PainIntensity painIntensity = PainIntensity.NO_PAIN;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "daily_symptom_items",
        joinColumns = @JoinColumn(name = "symptom_record_id", foreignKey = @ForeignKey(name = "fk_symptom_item_record"))
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "symptom_type", nullable = false, length = 50)
    private Set<SymptomType> symptoms = new HashSet<>();

    @Column(name = "pain_start_date")
    private LocalDate painStartDate;

    @Column(name = "pain_end_date")
    private LocalDate painEndDate;

    @Column(name = "pain_before_period", nullable = false)
    private Boolean painBeforePeriod = false;

    @Column(name = "pain_during_period", nullable = false)
    private Boolean painDuringPeriod = false;

    @Column(name = "pain_after_period", nullable = false)
    private Boolean painAfterPeriod = false;

    @Column(name = "experienced_pain_previous_cycle", nullable = false)
    private Boolean experiencedPainPreviousCycle = false;

    @Column(name = "other_symptom_text", length = 255)
    private String otherSymptomText;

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

    public LocalDate getRecordDate() {
        return recordDate;
    }

    public void setRecordDate(LocalDate recordDate) {
        this.recordDate = recordDate;
    }

    public PainIntensity getPainIntensity() {
        return painIntensity;
    }

    public void setPainIntensity(PainIntensity painIntensity) {
        this.painIntensity = painIntensity;
    }

    public Set<SymptomType> getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(Set<SymptomType> symptoms) {
        this.symptoms = symptoms != null ? symptoms : new HashSet<>();
    }

    public LocalDate getPainStartDate() {
        return painStartDate;
    }

    public void setPainStartDate(LocalDate painStartDate) {
        this.painStartDate = painStartDate;
    }

    public LocalDate getPainEndDate() {
        return painEndDate;
    }

    public void setPainEndDate(LocalDate painEndDate) {
        this.painEndDate = painEndDate;
    }

    public Boolean getPainBeforePeriod() {
        return painBeforePeriod;
    }

    public void setPainBeforePeriod(Boolean painBeforePeriod) {
        this.painBeforePeriod = painBeforePeriod;
    }

    public Boolean getPainDuringPeriod() {
        return painDuringPeriod;
    }

    public void setPainDuringPeriod(Boolean painDuringPeriod) {
        this.painDuringPeriod = painDuringPeriod;
    }

    public Boolean getPainAfterPeriod() {
        return painAfterPeriod;
    }

    public void setPainAfterPeriod(Boolean painAfterPeriod) {
        this.painAfterPeriod = painAfterPeriod;
    }

    public Boolean getExperiencedPainPreviousCycle() {
        return experiencedPainPreviousCycle;
    }

    public void setExperiencedPainPreviousCycle(Boolean experiencedPainPreviousCycle) {
        this.experiencedPainPreviousCycle = experiencedPainPreviousCycle;
    }

    public String getOtherSymptomText() {
        return otherSymptomText;
    }

    public void setOtherSymptomText(String otherSymptomText) {
        this.otherSymptomText = otherSymptomText;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
