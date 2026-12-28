package com.smartexam.fees.reports.controller;

import com.smartexam.fees.reports.dto.FeeFinanceReportResponse;
import com.smartexam.fees.reports.service.FeeFinanceReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/fees/reports")
@RequiredArgsConstructor
public class FeeFinanceReportController {

    private final FeeFinanceReportService service;

    @GetMapping("/summary")
    public ResponseEntity<FeeFinanceReportResponse> getSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        if (fromDate.isAfter(toDate)) {
            throw new IllegalArgumentException("fromDate must be on or before toDate.");
        }
        if (toDate.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("toDate cannot be in the future.");
        }
        return ResponseEntity.ok(service.getSummary(fromDate, toDate));
    }
}
