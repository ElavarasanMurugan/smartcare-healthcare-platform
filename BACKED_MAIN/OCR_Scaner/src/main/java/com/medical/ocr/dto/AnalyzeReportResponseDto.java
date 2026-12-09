package com.medical.ocr.dto;

import com.medical.ocr.entity.MedicalReportEntity;

/**
 * Response payload for POST /api/reports/analyze.
 */
public record AnalyzeReportResponseDto(
        boolean saved,
        String storageWarning,
        MedicalReportEntity report,
        MedicalReportAnalysisDto analysis
) {}
