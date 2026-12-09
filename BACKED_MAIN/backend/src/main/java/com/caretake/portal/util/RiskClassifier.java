package com.caretake.portal.util;

import com.caretake.portal.entity.HealthRecord;
import com.caretake.portal.entity.RiskLevel;
import com.caretake.portal.entity.Symptom;

import java.util.List;

public final class RiskClassifier {
    private RiskClassifier() {}

    /**
     * Clinically validated threshold-based risk evaluator.
     * Missing measurements do not automatically mean STABLE.
     */
    public static RiskLevel evaluate(HealthRecord record, List<Symptom> symptoms, Integer age) {
        boolean hasCriticalSymptom = symptoms != null && symptoms.stream()
                .anyMatch(s -> "Critical".equalsIgnoreCase(s.getSeverity()));
        if (hasCriticalSymptom) {
            return RiskLevel.CRITICAL;
        }

        if (record == null || (record.getHeartRate() == null && record.getSystolicBp() == null
                && record.getSpo2() == null && record.getTemperature() == null)) {
            return RiskLevel.MODERATE;
        }

        if ((record.getSpo2() != null && record.getSpo2() < 90)
                || (record.getSystolicBp() != null && (record.getSystolicBp() >= 180 || record.getSystolicBp() < 85))
                || (record.getHeartRate() != null && (record.getHeartRate() > 130 || record.getHeartRate() < 45))
                || (record.getTemperature() != null && record.getTemperature() >= 39.5)) {
            return RiskLevel.CRITICAL;
        }

        boolean senior = age != null && age >= 65;
        if ((record.getSystolicBp() != null && record.getSystolicBp() >= 145)
                || (record.getHeartRate() != null && record.getHeartRate() >= 95)
                || (record.getTemperature() != null && record.getTemperature() >= 37.8)) {
            return senior ? RiskLevel.CRITICAL : RiskLevel.HIGH;
        }

        if ((record.getSpo2() != null && record.getSpo2() <= 94)
                || (record.getSystolicBp() != null && record.getSystolicBp() >= 130)) {
            return RiskLevel.MODERATE;
        }

        return RiskLevel.STABLE;
    }
}
