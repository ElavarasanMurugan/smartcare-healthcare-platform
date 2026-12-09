package com.medical.ocr.repo;

import com.medical.ocr.entity.MedicalReportEntity;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository abstraction for storing and retrieving medical report entities.
 */
public interface MedicalReportRepository {

    MedicalReportEntity save(MedicalReportEntity entity);

    List<MedicalReportEntity> findAll(int limit);

    Optional<MedicalReportEntity> findById(UUID id);
}
