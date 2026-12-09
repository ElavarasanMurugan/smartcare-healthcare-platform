package com.medical.ocr.service;

import com.medical.ocr.dto.AnalyzeReportResponseDto;
import com.medical.ocr.dto.MedicalReportAnalysisDto;
import com.medical.ocr.entity.MedicalReportEntity;
import com.medical.ocr.exceptionHandler.ResourceNotFoundException;
import com.medical.ocr.repo.MedicalReportRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.UUID;

/**
 * Coordinates Gemini OCR analysis and Supabase persistence.
 */
@Service
public class MedicalReportService {

    private static final Logger log = LoggerFactory.getLogger(MedicalReportService.class);

    private final GeminiOcrService geminiOcrService;
    private final MedicalReportRepository reportRepository;

    public MedicalReportService(GeminiOcrService geminiOcrService, MedicalReportRepository reportRepository) {
        this.geminiOcrService = geminiOcrService;
        this.reportRepository = reportRepository;
    }

    public AnalyzeReportResponseDto analyzeAndMaybeSave(
            byte[] fileBytes,
            String fileName,
            String contentType,
            String language,
            String notes,
            boolean save
    ) {
        String resolvedLanguage = StringUtils.hasText(language) ? language.trim().toLowerCase() : "en";
        MedicalReportAnalysisDto analysis = geminiOcrService.analyzeReport(fileBytes, contentType, resolvedLanguage, notes);

        MedicalReportEntity savedEntity = null;
        boolean saved = false;
        String storageWarning = null;

        if (save) {
            try {
                MedicalReportEntity entity = new MedicalReportEntity();
                entity.setFileName(fileName);
                entity.setContentType(contentType);
                entity.setLanguage(resolvedLanguage);
                entity.setReportType(analysis.reportType());
                entity.setOverallStatus(analysis.overallStatus());
                entity.setPlainLanguageSummary(analysis.plainLanguageSummary());
                entity.setAnalysisJson(analysis);

                savedEntity = reportRepository.save(entity);
                saved = true;
            } catch (Exception ex) {
                log.warn("Could not persist report to Supabase: {}", ex.getMessage());
                storageWarning = "Analysis succeeded, but saving to Supabase failed: " + ex.getMessage();
            }
        }

        return new AnalyzeReportResponseDto(saved, storageWarning, savedEntity, analysis);
    }

    public List<MedicalReportEntity> listReports(int limit) {
        return reportRepository.findAll(limit);
    }

    public MedicalReportEntity getReportById(UUID id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medical report not found for id: " + id));
    }
}
