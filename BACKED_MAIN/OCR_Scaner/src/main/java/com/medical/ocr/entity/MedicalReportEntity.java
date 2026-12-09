package com.medical.ocr.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.medical.ocr.dto.MedicalReportAnalysisDto;

import java.time.OffsetDateTime;
import java.util.UUID;

/**
 * Persistence entity representing a row in the Supabase {@code medical_reports} table.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MedicalReportEntity {

    private UUID id;

    @JsonProperty("file_name")
    private String fileName;

    @JsonProperty("content_type")
    private String contentType;

    private String language;

    @JsonProperty("report_type")
    private String reportType;

    @JsonProperty("overall_status")
    private String overallStatus;

    @JsonProperty("plain_language_summary")
    private String plainLanguageSummary;

    @JsonProperty("analysis_json")
    private MedicalReportAnalysisDto analysisJson;

    @JsonProperty("created_at")
    private OffsetDateTime createdAt;

    public MedicalReportEntity() {
    }

    public MedicalReportEntity(
            UUID id,
            String fileName,
            String contentType,
            String language,
            String reportType,
            String overallStatus,
            String plainLanguageSummary,
            MedicalReportAnalysisDto analysisJson,
            OffsetDateTime createdAt
    ) {
        this.id = id;
        this.fileName = fileName;
        this.contentType = contentType;
        this.language = language;
        this.reportType = reportType;
        this.overallStatus = overallStatus;
        this.plainLanguageSummary = plainLanguageSummary;
        this.analysisJson = analysisJson;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getReportType() { return reportType; }
    public void setReportType(String reportType) { this.reportType = reportType; }

    public String getOverallStatus() { return overallStatus; }
    public void setOverallStatus(String overallStatus) { this.overallStatus = overallStatus; }

    public String getPlainLanguageSummary() { return plainLanguageSummary; }
    public void setPlainLanguageSummary(String plainLanguageSummary) { this.plainLanguageSummary = plainLanguageSummary; }

    public MedicalReportAnalysisDto getAnalysisJson() { return analysisJson; }
    public void setAnalysisJson(MedicalReportAnalysisDto analysisJson) { this.analysisJson = analysisJson; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
