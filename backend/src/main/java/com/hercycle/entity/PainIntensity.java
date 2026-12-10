package com.hercycle.entity;

/**
 * Pain intensity levels tracked in daily symptom records.
 */
public enum PainIntensity {
    NO_PAIN(0, "No Pain"),
    MILD(1, "Mild Pain"),
    MODERATE(2, "Moderate Pain"),
    SEVERE(3, "Severe Pain"),
    VERY_SEVERE(4, "Very Severe Pain");

    private final int severityRank;
    private final String displayName;

    PainIntensity(int severityRank, String displayName) {
        this.severityRank = severityRank;
        this.displayName = displayName;
    }

    public int getSeverityRank() {
        return severityRank;
    }

    public String getDisplayName() {
        return displayName;
    }

    public boolean hasPain() {
        return this != NO_PAIN;
    }
}
