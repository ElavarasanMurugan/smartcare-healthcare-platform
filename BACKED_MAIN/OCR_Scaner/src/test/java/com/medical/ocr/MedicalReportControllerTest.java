package com.medical.ocr;

import com.medical.ocr.config.AppProperties;
import com.medical.ocr.controller.MedicalReportController;
import com.medical.ocr.dto.AnalyzeReportResponseDto;
import com.medical.ocr.dto.MedicalReportAnalysisDto;
import com.medical.ocr.entity.MedicalReportEntity;
import com.medical.ocr.exceptionHandler.ResourceNotFoundException;
import com.medical.ocr.service.MedicalReportService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MedicalReportController.class)
@EnableConfigurationProperties(AppProperties.class)
class MedicalReportControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private MedicalReportService reportService;

    @Test
    void healthEndpointReturnsSupportedLanguages() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.supportedLanguages").isArray());
    }

    @Test
    void analyzeReportRejectsUnsupportedContentType() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file", "bad.exe", "application/octet-stream", new byte[]{1, 2, 3}
        );

        mockMvc.perform(multipart("/api/reports/analyze").file(file))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Unsupported file type")));
    }

    @Test
    void getMissingReportReturns404() throws Exception {
        UUID id = UUID.randomUUID();
        when(reportService.getReportById(id)).thenThrow(new ResourceNotFoundException("Not found"));

        mockMvc.perform(get("/api/reports/" + id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void analyzeReportReturnsStructuredMultilingualResponse() throws Exception {
        MedicalReportAnalysisDto analysis = new MedicalReportAnalysisDto(
                "hi",
                "लिपिड प्रोफाइल",
                "ATTENTION_NEEDED",
                "कोलेस्ट्रॉल थोड़ा अधिक है।",
                List.of("LDL 145 mg/dL है"),
                List.of("डॉक्टर से सलाह लें"),
                "केवल जानकारी के लिए।",
                new MedicalReportAnalysisDto.PatientInfoDto("Asha", "62", "F", "2026-11-29", "City Lab"),
                List.of(new MedicalReportAnalysisDto.LabMetricDto("LDL", "145", 145.0, "mg/dL", "< 100", 0.0, 100.0, "HIGH", "खराब कोलेस्ट्रॉल।", "पाइप में जमी चिकनाई की तरह।")),
                "LDL 145 mg/dL"
        );

        UUID id = UUID.randomUUID();
        MedicalReportEntity entity = new MedicalReportEntity(
                id, "lipid.png", "image/png", "hi", "लिपिड प्रोफाइल", "ATTENTION_NEEDED",
                analysis.plainLanguageSummary(), analysis, OffsetDateTime.now()
        );

        when(reportService.analyzeAndMaybeSave(any(), eq("lipid.png"), eq("image/png"), eq("hi"), any(), eq(true)))
                .thenReturn(new AnalyzeReportResponseDto(true, null, entity, analysis));

        MockMultipartFile file = new MockMultipartFile(
                "file", "lipid.png", "image/png", new byte[]{10, 20, 30}
        );

        mockMvc.perform(multipart("/api/reports/analyze").file(file).param("language", "hi"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.saved").value(true))
                .andExpect(jsonPath("$.report.id").value(id.toString()))
                .andExpect(jsonPath("$.analysis.language").value("hi"))
                .andExpect(jsonPath("$.analysis.metrics[0].status").value("HIGH"));
    }
}
