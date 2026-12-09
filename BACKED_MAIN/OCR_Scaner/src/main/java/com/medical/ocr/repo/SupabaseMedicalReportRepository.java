package com.medical.ocr.repo;

import com.medical.ocr.config.AppProperties;
import com.medical.ocr.entity.MedicalReportEntity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Repository;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Supabase PostgREST implementation of {@link MedicalReportRepository}.
 */
@Repository
public class SupabaseMedicalReportRepository implements MedicalReportRepository {

    private static final Logger log = LoggerFactory.getLogger(SupabaseMedicalReportRepository.class);

    private final RestClient restClient;
    private final AppProperties properties;

    public SupabaseMedicalReportRepository(RestClient.Builder restClientBuilder, AppProperties properties) {
        this.properties = properties;
        this.restClient = restClientBuilder
                .baseUrl(properties.getSupabase().getUrl() + "/rest/v1")
                .build();
    }

    @Override
    public MedicalReportEntity save(MedicalReportEntity entity) {
        validateConfig();

        Map<String, Object> payload = new HashMap<>();
        payload.put("file_name", entity.getFileName());
        payload.put("content_type", entity.getContentType());
        payload.put("language", entity.getLanguage());
        payload.put("report_type", entity.getReportType());
        payload.put("overall_status", entity.getOverallStatus());
        payload.put("plain_language_summary", entity.getPlainLanguageSummary());
        payload.put("analysis_json", entity.getAnalysisJson());

        List<MedicalReportEntity> inserted = restClient.post()
                .uri("/{table}", properties.getSupabase().getTable())
                .header("apikey", properties.getSupabase().getKey())
                .header("Authorization", "Bearer " + properties.getSupabase().getKey())
                .header("Prefer", "return=representation")
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(new ParameterizedTypeReference<>() {});

        if (inserted == null || inserted.isEmpty()) {
            throw new IllegalStateException("Supabase insert returned no record.");
        }

        log.info("Saved medical report {} to Supabase table {}", inserted.get(0).getId(), properties.getSupabase().getTable());
        return inserted.get(0);
    }

    @Override
    public List<MedicalReportEntity> findAll(int limit) {
        validateConfig();
        int safeLimit = Math.max(1, Math.min(limit, 100));

        List<MedicalReportEntity> reports = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/{table}")
                        .queryParam("select", "*")
                        .queryParam("order", "created_at.desc")
                        .queryParam("limit", safeLimit)
                        .build(properties.getSupabase().getTable()))
                .header("apikey", properties.getSupabase().getKey())
                .header("Authorization", "Bearer " + properties.getSupabase().getKey())
                .retrieve()
                .body(new ParameterizedTypeReference<>() {});

        return reports != null ? reports : List.of();
    }

    @Override
    public Optional<MedicalReportEntity> findById(UUID id) {
        validateConfig();

        List<MedicalReportEntity> reports = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/{table}")
                        .queryParam("select", "*")
                        .queryParam("id", "eq." + id)
                        .build(properties.getSupabase().getTable()))
                .header("apikey", properties.getSupabase().getKey())
                .header("Authorization", "Bearer " + properties.getSupabase().getKey())
                .retrieve()
                .body(new ParameterizedTypeReference<>() {});

        if (reports == null || reports.isEmpty()) {
            return Optional.empty();
        }
        return Optional.of(reports.get(0));
    }

    private void validateConfig() {
        if (!StringUtils.hasText(properties.getSupabase().getUrl())
                || !StringUtils.hasText(properties.getSupabase().getKey())) {
            throw new IllegalStateException("Supabase URL and key must be configured under app.supabase.");
        }
    }
}
