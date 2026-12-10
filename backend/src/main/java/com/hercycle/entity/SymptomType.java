package com.hercycle.entity;

/**
 * Symptoms that users can record on a daily basis.
 */
public enum SymptomType {
    LOWER_ABDOMINAL_PAIN("Lower abdominal pain"),
    BACK_PAIN("Back pain"),
    HEADACHE("Headache"),
    CRAMPS("Cramps"),
    BREAST_TENDERNESS("Breast tenderness"),
    BLOATING("Bloating"),
    FATIGUE("Fatigue"),
    NAUSEA("Nausea"),
    MOOD_SWINGS("Mood swings"),
    OTHER("Other symptoms");

    private final String displayName;

    SymptomType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
