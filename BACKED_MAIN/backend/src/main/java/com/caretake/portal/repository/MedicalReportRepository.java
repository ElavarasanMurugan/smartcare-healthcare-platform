package com.caretake.portal.repository;

import com.caretake.portal.entity.MedicalReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface MedicalReportRepository extends JpaRepository<MedicalReport, UUID> {
    List<MedicalReport> findAllByOrderByCreatedAtDesc();
    List<MedicalReport> findByReportTypeIgnoreCaseOrderByCreatedAtDesc(String reportType);
}
