package com.medical.ocr.controller;

import com.medical.ocr.config.AppProperties;
import com.medical.ocr.dto.AnalyzeReportResponseDto;
import com.medical.ocr.entity.MedicalReportEntity;
import com.medical.ocr.service.MedicalReportService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api")
public class MedicalReportController {

    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/webp",
            "image/gif",
            "application/pdf",
            "text/plain"
    );

    private final MedicalReportService reportService;
    private final AppProperties properties;

    public MedicalReportController(MedicalReportService reportService, AppProperties properties) {
        this.reportService = reportService;
        this.properties = properties;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        long activeKeys = properties.getGemini().getApiKeys().stream()
                .filter(StringUtils::hasText)
                .count();
        return Map.of(
                "status", "UP",
                "geminiModel", properties.getGemini().getModel(),
                "geminiKeysConfigured", activeKeys,
                "supabaseTable", properties.getSupabase().getTable(),
                "supportedLanguages", List.of("en", "ta", "hi", "fr", "es", "te")
        );
    }

    @PostMapping(value = "/reports/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AnalyzeReportResponseDto> analyzeReport(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "language", defaultValue = "en") String language,
            @RequestParam(value = "notes", required = false) String notes,
            @RequestParam(value = "save", defaultValue = "true") boolean save
    ) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file must not be empty.");
        }

        String contentType = file.getContentType();
        if (!StringUtils.hasText(contentType) || !ALLOWED_MIME_TYPES.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException(
                    "Unsupported file type: " + contentType + ". Allowed: PNG, JPEG, WEBP, GIF, PDF, TXT."
            );
        }

        String normalizedMime = "image/jpg".equalsIgnoreCase(contentType) ? "image/jpeg" : contentType;
        String fileName = StringUtils.hasText(file.getOriginalFilename()) ? file.getOriginalFilename() : "medical-report";

        AnalyzeReportResponseDto response = reportService.analyzeAndMaybeSave(
                file.getBytes(), fileName, normalizedMime, language, notes, save
        );
        return ResponseEntity.ok(response);
    }

    @GetMapping("/reports")
    public List<MedicalReportEntity> listReports(@RequestParam(value = "limit", defaultValue = "20") int limit) {
        return reportService.listReports(limit);
    }

    @GetMapping("/reports/{id}")
    public MedicalReportEntity getReport(@PathVariable UUID id) {
        return reportService.getReportById(id);
    }
}
