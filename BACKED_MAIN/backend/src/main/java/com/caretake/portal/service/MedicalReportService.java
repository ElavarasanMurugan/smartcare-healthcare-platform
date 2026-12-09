package com.caretake.portal.service;

import com.caretake.portal.dto.MedicalReportRequest;
import com.caretake.portal.entity.MedicalReport;
import java.util.List;

public interface MedicalReportService {
    List<MedicalReport> getAll(String reportType);
    MedicalReport save(MedicalReportRequest request);
}
