package com.medical.ocr;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.medical.ocr.config.AppProperties;
import com.medical.ocr.dto.MedicalReportAnalysisDto;
import com.medical.ocr.service.GeminiOcrService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class GeminiOcrServiceTest {

    @Test
    void rotatesKeyAndReturnsMultilingualAnalysis() throws Exception {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();

        AppProperties props = new AppProperties();
        props.getGemini().setBaseUrl("https://generativelanguage.googleapis.com/v1beta");
        props.getGemini().setModel("gemini-2.5-flash");
        props.getGemini().setApiKeys(List.of("key-1", "key-2"));

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("x-goog-api-key", "key-1"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));

        String candidateJson = """
                {
                  "language": "ta",
                  "reportType": "முழு இரத்த அணுக்கள் பரிசோதனை",
                  "overallStatus": "NORMAL",
                  "plainLanguageSummary": "உங்கள் இரத்த அளவுகள் சாதாரணமாக உள்ளன.",
                  "keyFindings": ["ஹீமோகுளோபின் சாதாரணமாக உள்ளது"],
                  "recommendations": ["வழக்கமான பரிசோதனையை தொடரவும்"],
                  "disclaimer": "இது தகவல் நோக்கத்திற்காக மட்டுமே.",
                  "patientInfo": {"patientName": "Ravi", "age": "65", "gender": "M", "reportDate": "2026-11-29", "labName": "Apollo"},
                  "metrics": [
                    {
                      "name": "Hemoglobin",
                      "value": "14.2",
                      "numericValue": 14.2,
                      "unit": "g/dL",
                      "referenceRange": "13.0 - 17.0",
                      "minReference": 13.0,
                      "maxReference": 17.0,
                      "status": "NORMAL",
                      "explanation": "உடலுக்கு ஆக்ஸிஜன் எடுத்துச் செல்லும் புரதம்.",
                      "simpleAnalogy": "உடலில் ஆக்ஸிஜன் கொண்டு செல்லும் சிறிய பேருந்துகள் போல."
                    }
                  ],
                  "rawExtractedText": "Hemoglobin 14.2 g/dL"
                }
                """;

        String geminiEnvelope = """
                {
                  "candidates": [
                    {
                      "content": {
                        "parts": [
                          { "text": %s }
                        ]
                      }
                    }
                  ]
                }
                """.formatted(new ObjectMapper().writeValueAsString(candidateJson));

        server.expect(requestTo("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("x-goog-api-key", "key-2"))
                .andRespond(withSuccess(geminiEnvelope, MediaType.APPLICATION_JSON));

        GeminiOcrService service = new GeminiOcrService(builder, props, new ObjectMapper());
        MedicalReportAnalysisDto result = service.analyzeReport("sample".getBytes(StandardCharsets.UTF_8), "image/png", "ta", null);

        assertThat(result.language()).isEqualTo("ta");
        assertThat(result.overallStatus()).isEqualTo("NORMAL");
        assertThat(result.metrics()).hasSize(1);
        assertThat(result.metrics().get(0).simpleAnalogy()).isNotBlank();
        server.verify();
    }
}
