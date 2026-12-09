package com.caretake.portal.service.impl;

import com.caretake.portal.dto.MedicalReportRequest;
import com.caretake.portal.entity.MedicalReport;
import com.caretake.portal.repository.MedicalReportRepository;
import com.caretake.portal.service.MedicalReportService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MedicalReportServiceImpl implements MedicalReportService {

    private final MedicalReportRepository repository;

    public MedicalReportServiceImpl(MedicalReportRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<MedicalReport> getAll(String reportType) {
        if (reportType == null || reportType.isBlank() || "Overview".equalsIgnoreCase(reportType)) {
            return repository.findAllByOrderByCreatedAtDesc();
        }
        return repository.findByReportTypeIgnoreCaseOrderByCreatedAtDesc(reportType);
    }

    @Override
    public MedicalReport save(MedicalReportRequest req) {
        MedicalReport report = new MedicalReport();
        report.setFileName(req.getFileName());
        report.setContentType(req.getContentType());
        report.setReportType(req.getReportType());
        report.setOverallStatus(req.getOverallStatus());
        report.setPlainLanguageSummary(req.getPlainLanguageSummary());
        report.setAnalysisJson(req.getAnalysisJson());
        report.setDoctorName(req.getDoctorName());
        report.setHospitalName(req.getHospitalName());
        return repository.save(report);
    }
}
