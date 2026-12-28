package com.smartexam.fees.reports.service.impl;

import com.smartexam.fees.reports.dto.FeeFinanceReportResponse;
import com.smartexam.fees.reports.dto.FeeFinanceReportResponse.MonthlyFinanceReportRow;
import com.smartexam.fees.reports.dto.FeeFinanceReportResponse.PaymentMethodReportRow;
import com.smartexam.fees.reports.service.FeeFinanceReportService;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FeeFinanceReportServiceImpl implements FeeFinanceReportService {

    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private final JdbcTemplate jdbcTemplate;
    private final CurrentUserService currentUserService;

    @Override
    public FeeFinanceReportResponse getSummary(LocalDate fromDate, LocalDate toDate) {
        Long organizationId = currentUserService.getOrganizationId();
        LocalDateTime from = fromDate.atStartOfDay();
        LocalDateTime until = toDate.plusDays(1).atStartOfDay(); // exclusive upper bound

        List<BigDecimal> collectionTotals = jdbcTemplate.query(
                """
                SELECT COALESCE(SUM(p.amount), 0), COUNT(*)
                FROM fee_payments p
                WHERE p.organization_id = ? AND p.active = TRUE
                  AND p.paid_at >= ? AND p.paid_at < ?
                """,
                (rs, rowNum) -> rs.getBigDecimal(1), organizationId, Timestamp.valueOf(from), Timestamp.valueOf(until));
        BigDecimal grossCollected = firstOrZero(collectionTotals);
        long paymentCount = jdbcTemplate.queryForObject(
                """
                   SELECT COUNT(*) FROM fee_payments p
                   WHERE p.organization_id = ? AND p.active = TRUE
                     AND p.paid_at >= ? AND p.paid_at < ?
                     """,
                Long.class, organizationId, Timestamp.valueOf(from), Timestamp.valueOf(until));

        BigDecimal processedRefunds = jdbcTemplate.queryForObject(
                """
                   SELECT COALESCE(SUM(r.amount), 0) FROM fee_refunds r
                   WHERE r.organization_id = ? AND r.active = TRUE AND r.status = 'PROCESSED'
                     AND r.processed_at >= ? AND r.processed_at < ?""",
                BigDecimal.class, organizationId, Timestamp.valueOf(from), Timestamp.valueOf(until));
        Long refundCountValue = jdbcTemplate.queryForObject(
                """
                   SELECT COUNT(*) FROM fee_refunds r
                   WHERE r.organization_id = ? AND r.active = TRUE AND r.status = 'PROCESSED'
                     AND r.processed_at >= ? AND r.processed_at < ?""",
                Long.class, organizationId, Timestamp.valueOf(from), Timestamp.valueOf(until));

        DueTotals dueTotals = jdbcTemplate.queryForObject(
                """
                          SELECT COALESCE(SUM(d.amount), 0), COALESCE(SUM(d.paid_amount), 0),
                          COALESCE(SUM(GREATEST(d.amount - d.paid_amount, 0)), 0)
                   FROM student_fee_dues d
                   WHERE d.organization_id = ? AND d.active = TRUE
                     AND d.status NOT IN ('CANCELLED', 'WAIVED')""",
                (rs, rowNum) -> new DueTotals(rs.getBigDecimal(1), rs.getBigDecimal(2), rs.getBigDecimal(3)),
                organizationId);

        List<PaymentMethodReportRow> methods = jdbcTemplate.query(
                """
                   SELECT p.payment_method, COALESCE(SUM(p.amount), 0), COUNT(*)
                   FROM fee_payments p
                   WHERE p.organization_id = ? AND p.active = TRUE
                     AND p.paid_at >= ? AND p.paid_at < ?
                   GROUP BY p.payment_method ORDER BY SUM(p.amount) DESC""",
                (rs, rowNum) -> new PaymentMethodReportRow(
                        rs.getString(1), safe(rs.getBigDecimal(2)), rs.getLong(3)),
                organizationId, Timestamp.valueOf(from), Timestamp.valueOf(until));

        List<MonthlyFinanceReportRow> trend = jdbcTemplate.query(
                """
                   SELECT x.month_key, SUM(x.gross_amount), SUM(x.refund_amount)
                   FROM (
                     SELECT DATE_FORMAT(p.paid_at, '%Y-%m') AS month_key,
                            SUM(p.amount) AS gross_amount, 0 AS refund_amount
                     FROM fee_payments p
                     WHERE p.organization_id = ? AND p.active = TRUE
                       AND p.paid_at >= ? AND p.paid_at < ?
                     GROUP BY DATE_FORMAT(p.paid_at, '%Y-%m')
                     UNION ALL
                     SELECT DATE_FORMAT(r.processed_at, '%Y-%m') AS month_key,
                            0 AS gross_amount, SUM(r.amount) AS refund_amount
                     FROM fee_refunds r
                     WHERE r.organization_id = ? AND r.active = TRUE AND r.status = 'PROCESSED'
                       AND r.processed_at >= ? AND r.processed_at < ?
                     GROUP BY DATE_FORMAT(r.processed_at, '%Y-%m')
                   ) x
                   GROUP BY x.month_key ORDER BY x.month_key""",
                (rs, rowNum) -> {
                    BigDecimal gross = safe(rs.getBigDecimal(2));
                    BigDecimal refunds = safe(rs.getBigDecimal(3));
                    return new MonthlyFinanceReportRow(rs.getString(1), gross, refunds, gross.subtract(refunds));
                }, organizationId, Timestamp.valueOf(from), Timestamp.valueOf(until),
                organizationId, Timestamp.valueOf(from), Timestamp.valueOf(until));

        processedRefunds = safe(processedRefunds);
        BigDecimal net = grossCollected.subtract(processedRefunds);
        return new FeeFinanceReportResponse(fromDate, toDate, grossCollected, processedRefunds, net,
                paymentCount, refundCountValue == null ? 0 : refundCountValue,
                dueTotals == null ? ZERO : safe(dueTotals.billed()),
                dueTotals == null ? ZERO : safe(dueTotals.paid()),
                dueTotals == null ? ZERO : safe(dueTotals.outstanding()), methods, trend);
    }

    private BigDecimal firstOrZero(List<BigDecimal> values) {
        return values.isEmpty() ? ZERO : safe(values.get(0));
    }
    private BigDecimal safe(BigDecimal value) { return value == null ? ZERO : value; }
    private record DueTotals(BigDecimal billed, BigDecimal paid, BigDecimal outstanding) {}
}
