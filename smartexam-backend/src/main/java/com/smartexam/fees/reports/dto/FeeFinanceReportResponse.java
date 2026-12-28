package com.smartexam.fees.reports.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record FeeFinanceReportResponse(
        LocalDate fromDate,
        LocalDate toDate,
        BigDecimal grossCollected,
        BigDecimal processedRefunds,
        BigDecimal netCollections,
        long paymentCount,
        long processedRefundCount,
        BigDecimal totalBilled,
        BigDecimal paidAgainstDues,
        BigDecimal outstandingAmount,
        List<PaymentMethodReportRow> paymentMethods,
        List<MonthlyFinanceReportRow> monthlyTrend
) {
    public record PaymentMethodReportRow(String method, BigDecimal amount, long transactions) {}
    public record MonthlyFinanceReportRow(String month, BigDecimal grossCollected,
                                          BigDecimal processedRefunds, BigDecimal netCollections) {}
}
