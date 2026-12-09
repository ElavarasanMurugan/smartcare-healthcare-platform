package com.medical.ocr.dto;

import java.time.OffsetDateTime;

/**
 * Standardized API error response body.
 */
public record ApiErrorDto(
        OffsetDateTime timestamp,
        int status,
        String error,
        String message,
        String path
) {}
