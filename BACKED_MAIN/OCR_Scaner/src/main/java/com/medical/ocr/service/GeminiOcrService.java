package com.medical.ocr.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.medical.ocr.config.AppProperties;
import com.medical.ocr.dto.MedicalReportAnalysisDto;
import com.medical.ocr.exceptionHandler.ExternalApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Calls the Gemini multimodal API to perform OCR on medical reports and return
 * structured biomarker data plus elderly- and child-friendly multilingual explanations.
 */
@Service
public class GeminiOcrService {

    private static final Logger log = LoggerFactory.getLogger(GeminiOcrService.class);

    private static final Map<String, String> LANGUAGE_NAMES = Map.of(
            "en", "English",
            "ta", "Tamil (தமிழ்)",
            "hi", "Hindi (हिन्दी)",
            "fr", "French (Français)",
            "es", "Spanish (Español)",
            "te", "Telugu (తెలుగు)",
            "ml", "Malayalam (മലയാളം)",
            "kn", "Kannada (ಕನ್ನಡ)",
            "de", "German (Deutsch)",
            "ar", "Arabic (العربية)"
    );

    private static final String ANALYSIS_PROMPT_TEMPLATE = """
            You are a caring, clear medical report OCR and patient-education assistant.
            Carefully read the attached medical report image or PDF and extract all visible information.
            Write ALL human-readable text fields (reportType, plainLanguageSummary, keyFindings, recommendations, disclaimer, metrics[].explanation, metrics[].simpleAnalogy) in: %s.
            Keep "overallStatus" strictly one of: NORMAL, ATTENTION_NEEDED, CRITICAL.
            Keep each metric's "status" strictly one of: NORMAL, LOW, HIGH, CRITICAL, UNKNOWN.
            Make "plainLanguageSummary" and "simpleAnalogy" very warm, simple, and easy for an elderly person or a child to understand (avoid heavy medical jargon).

            Return ONLY valid JSON matching this exact structure (no markdown fences, no extra text):
            {
              "language": "%s",
              "reportType": "Report title in target language",
              "overallStatus": "NORMAL | ATTENTION_NEEDED | CRITICAL",
              "plainLanguageSummary": "Warm, simple 3-5 sentence explanation in target language.",
              "keyFindings": ["Simple takeaway 1 in target language", "Simple takeaway 2"],
              "recommendations": ["Simple next step in target language"],
              "disclaimer": "Informational-only medical disclaimer in target language.",
              "patientInfo": {
                "patientName": "string or null",
                "age": "string or null",
                "gender": "string or null",
                "reportDate": "string or null",
                "labName": "string or null"
              },
              "metrics": [
                {
                  "name": "Test/Biomarker name",
                  "value": "Measured value as string",
                  "numericValue": 12.5,
                  "unit": "g/dL or null",
                  "referenceRange": "12.0 - 15.5",
                  "minReference": 12.0,
                  "maxReference": 15.5,
                  "status": "NORMAL | LOW | HIGH | CRITICAL | UNKNOWN",
                  "explanation": "One-sentence explanation in target language.",
                  "simpleAnalogy": "Very easy analogy for a child or elderly person in target language."
                }
              ],
              "rawExtractedText": "Full transcribed text from the report"
            }
            Use null for numericValue, minReference, or maxReference if a metric is non-numeric or lacks a numeric range.
            """;

    private final RestClient restClient;
    private final AppProperties properties;
    private final ObjectMapper objectMapper;
    private final AtomicInteger keyCursor = new AtomicInteger(0);

    public GeminiOcrService(
            RestClient.Builder restClientBuilder,
            AppProperties properties,
            ObjectMapper objectMapper
    ) {
        this.restClient = restClientBuilder
                .baseUrl(properties.getGemini().getBaseUrl())
                .build();
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    /**
     * Sends the uploaded report bytes to Gemini with automatic API key rotation on failure.
     */
    public MedicalReportAnalysisDto analyzeReport(byte[] fileBytes, String mimeType, String languageCode, String userNotes) {
        List<String> keys = properties.getGemini().getApiKeys().stream()
                .filter(StringUtils::hasText)
                .map(String::trim)
                .toList();

        if (keys.isEmpty()) {
            throw new IllegalStateException("No Gemini API keys configured under app.gemini.api-keys.");
        }

        String normalizedLang = StringUtils.hasText(languageCode) ? languageCode.trim().toLowerCase() : "en";
        String languageDisplay = LANGUAGE_NAMES.getOrDefault(normalizedLang, normalizedLang);

        String prompt = ANALYSIS_PROMPT_TEMPLATE.formatted(languageDisplay, normalizedLang);
        if (StringUtils.hasText(userNotes)) {
            prompt += "\nAdditional patient/user context: " + userNotes.trim();
        }

        String base64Data = Base64.getEncoder().encodeToString(fileBytes);
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of(
                                "parts", List.of(
                                        Map.of("text", prompt),
                                        Map.of("inline_data", Map.of(
                                                "mime_type", mimeType,
                                                "data", base64Data
                                        ))
                                )
                        )
                ),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "temperature", 0.1
                )
        );

        int startIdx = Math.floorMod(keyCursor.getAndIncrement(), keys.size());
        ExternalApiException lastError = null;

        for (int attempt = 0; attempt < keys.size(); attempt++) {
            int idx = (startIdx + attempt) % keys.size();
            String apiKey = keys.get(idx);
            try {
                log.info("Calling Gemini model {} (lang={}) using OCR key slot #{}",
                        properties.getGemini().getModel(), normalizedLang, idx + 1);
                String responseJson = restClient.post()
                        .uri("/models/{model}:generateContent", properties.getGemini().getModel())
                        .header("x-goog-api-key", apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(requestBody)
                        .retrieve()
                        .body(String.class);

                return parseGeminiResponse(responseJson);
            } catch (RestClientException | IllegalStateException ex) {
                log.warn("Gemini request failed on OCR key slot #{}: {}", idx + 1, ex.getMessage());
                lastError = new ExternalApiException(
                        "Gemini API call failed on key slot #" + (idx + 1) + ": " + ex.getMessage(), ex);
            }
        }

        throw lastError != null ? lastError : new ExternalApiException("All Gemini API keys failed.");
    }

    MedicalReportAnalysisDto parseGeminiResponse(String responseJson) {
        try {
            JsonNode root = objectMapper.readTree(responseJson);
            JsonNode textNode = root.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text");

            if (textNode.isMissingNode() || !StringUtils.hasText(textNode.asText())) {
                throw new IllegalStateException("Gemini response did not contain candidate text.");
            }

            String cleanedJson = stripCodeFences(textNode.asText());
            return objectMapper.readValue(cleanedJson, MedicalReportAnalysisDto.class);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Failed to parse Gemini JSON output: " + ex.getMessage(), ex);
        }
    }

    private static String stripCodeFences(String text) {
        String trimmed = text.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            int lastFence = trimmed.lastIndexOf("```");
            if (firstNewline > 0 && lastFence > firstNewline) {
                return trimmed.substring(firstNewline + 1, lastFence).trim();
            }
        }
        return trimmed;
    }
}
