package com.caretake.portal.dto;

import jakarta.validation.constraints.NotBlank;

public class MedicalReportRequest {
    @NotBlank
    private String fileName;
    @NotBlank
    private String contentType;
    @NotBlank
    private String reportType;
    private String overallStatus = "Normal";
    private String plainLanguageSummary;
    private String analysisJson;
    private String doctorName;
    private String hospitalName;

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public String getReportType() { return reportType; }
    public void setReportType(String reportType) { this.reportType = reportType; }
    public String getOverallStatus() { return overallStatus; }
    public void setOverallStatus(String overallStatus) { this.overallStatus = overallStatus; }
    public String getPlainLanguageSummary() { return plainLanguageSummary; }
    public void setPlainLanguageSummary(String plainLanguageSummary) { this.plainLanguageSummary = plainLanguageSummary; }
    public String getAnalysisJson() { return analysisJson; }
    public void setAnalysisJson(String analysisJson) { this.analysisJson = analysisJson; }
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
}
