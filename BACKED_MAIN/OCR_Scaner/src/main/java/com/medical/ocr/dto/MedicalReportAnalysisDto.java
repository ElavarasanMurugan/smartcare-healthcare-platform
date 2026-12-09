package com.medical.ocr.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

/**
 * Structured medical report analysis returned by Gemini OCR in the requested language.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record MedicalReportAnalysisDto(
        String language,
        String reportType,
        String overallStatus,
        String plainLanguageSummary,
        List<String> keyFindings,
        List<String> recommendations,
        String disclaimer,
        PatientInfoDto patientInfo,
        List<LabMetricDto> metrics,
        String rawExtractedText
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record PatientInfoDto(
            String patientName,
            String age,
            String gender,
            String reportDate,
            String labName
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record LabMetricDto(
            String name,
            String value,
            Double numericValue,
            String unit,
            String referenceRange,
            Double minReference,
            Double maxReference,
            String status,
            String explanation,
            String simpleAnalogy
    ) {}
}
