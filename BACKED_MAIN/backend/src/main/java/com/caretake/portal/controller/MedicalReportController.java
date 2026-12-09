package com.caretake.portal.controller;

import com.caretake.portal.dto.MedicalReportRequest;
import com.caretake.portal.entity.MedicalReport;
import com.caretake.portal.service.MedicalReportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class MedicalReportController {

    private final MedicalReportService service;

    public MedicalReportController(MedicalReportService service) {
        this.service = service;
    }

    @GetMapping
    public List<MedicalReport> list(@RequestParam(required = false) String reportType) {
        return service.getAll(reportType);
    }

    @PostMapping
    public ResponseEntity<MedicalReport> upload(@Valid @RequestBody MedicalReportRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(req));
    }
}
