package com.smartexam.fees.reports.service;

import com.smartexam.fees.reports.dto.FeeFinanceReportResponse;
import java.time.LocalDate;

public interface FeeFinanceReportService {
    FeeFinanceReportResponse getSummary(LocalDate fromDate, LocalDate toDate);
}
