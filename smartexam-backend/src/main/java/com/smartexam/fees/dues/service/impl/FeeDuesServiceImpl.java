
package com.smartexam.fees.dues.service.impl;

import com.smartexam.fees.assignment.entity.StudentFeeAssignment;
import com.smartexam.fees.assignment.repository.StudentFeeAssignmentRepository;
import com.smartexam.fees.category.enums.FeeFrequency;
import com.smartexam.fees.concession.entity.ConcessionStatus;
import com.smartexam.fees.concession.entity.ConcessionValueType;
import com.smartexam.fees.concession.entity.DiscountScholarship;
import com.smartexam.fees.concession.repository.DiscountScholarshipRepository;
import com.smartexam.fees.dues.dto.*;
import com.smartexam.fees.dues.entity.FeeDueStatus;
import com.smartexam.fees.dues.entity.StudentFeeDue;
import com.smartexam.fees.dues.repository.StudentFeeDueRepository;
import com.smartexam.fees.dues.service.FeeDuesService;
import com.smartexam.security.service.CurrentUserService;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FeeDuesServiceImpl implements FeeDuesService {

    private static final BigDecimal ZERO = new BigDecimal("0.00");
    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100.00");

    private final StudentFeeAssignmentRepository assignmentRepository;
    private final StudentFeeDueRepository dueRepository;
    private final CurrentUserService currentUserService;
    private final DiscountScholarshipRepository concessionRepository;

    @Override
    @Transactional(readOnly = true)
    public FeeDuesPreviewResponse preview(GenerateFeeDuesRequest request) {

        Long organizationId = requireOrganizationId();
        YearMonth month = parseMonth(request.getBillingMonth());

        List<StudentFeeAssignment> eligible = eligibleAssignments(
                organizationId,
                request.getAcademicSessionId(),
                month
        );

        int alreadyGenerated = 0;

        BigDecimal total = ZERO;

        List<FeeDueRowResponse> rows = new ArrayList<>();

        for (StudentFeeAssignment assignment : eligible) {

            boolean exists = dueRepository.existsByAssignmentIdAndBillingPeriod(
                    assignment.getId(),
                    month.toString()
            );

            if (exists) {
                alreadyGenerated++;
                continue;
            }

            BigDecimal originalAmount = money(assignment.getAssignedAmount());

            BigDecimal payableAmount =
                    calculatePayableAmount(assignment, month);

            total = total.add(payableAmount);

            rows.add(toPreviewRow(
                    assignment,
                    month,
                    originalAmount,
                    payableAmount
            ));
        }

        return new FeeDuesPreviewResponse(
                request.getAcademicSessionId(),
                month.toString(),
                rows.size(),
                alreadyGenerated,
                total,
                rows
        );
    }

    @Override
    public GenerateFeeDuesResponse generate(GenerateFeeDuesRequest request) {

        Long organizationId = requireOrganizationId();

        YearMonth month = parseMonth(request.getBillingMonth());

        List<StudentFeeAssignment> eligible = eligibleAssignments(
                organizationId,
                request.getAcademicSessionId(),
                month
        );

        int generated = 0;
        int skipped = 0;

        BigDecimal generatedAmount = ZERO;

        for (StudentFeeAssignment assignment : eligible) {

            BigDecimal originalAmount = money(
                    assignment.getAssignedAmount()
            );

            BigDecimal payableAmount =
                    calculatePayableAmount(assignment, month);

            var existingDue = dueRepository.findByAssignmentIdAndBillingPeriod(
                    assignment.getId(),
                    month.toString()
            );

            // Handle an already existing due.
            if (existingDue.isPresent()) {

                StudentFeeDue due = existingDue.get();

                BigDecimal paidAmount = money(due.getPaidAmount());

                /*
                 * Never change an existing partially paid or fully paid due.
                 */
                if (paidAmount.compareTo(ZERO) == 0) {

                    due.setOriginalAmount(originalAmount);

                    due.setConcessionAmount(
                            originalAmount.subtract(payableAmount).max(ZERO)
                    );

                    due.setAmount(payableAmount);

                    dueRepository.save(due);
                }

                skipped++;
                continue;
            }

            // Do not generate zero-value dues.
            if (payableAmount.compareTo(ZERO) <= 0) {
                skipped++;
                continue;
            }

            LocalDate calculatedDueDate = dueDate(
                    month,
                    assignment.getFeeStructure().getDueDay()
            );

            StudentFeeDue due = new StudentFeeDue();

            due.setOrganization(assignment.getOrganization());
            due.setAssignment(assignment);

            due.setBillingPeriod(month.toString());

            due.setPeriodStart(month.atDay(1));
            due.setPeriodEnd(month.atEndOfMonth());

            due.setDueDate(calculatedDueDate);

            /*
             * Store the original fee and concession snapshot.
             */
            due.setOriginalAmount(originalAmount);

            due.setConcessionAmount(
                    originalAmount.subtract(payableAmount).max(ZERO)
            );

            due.setAmount(payableAmount);
            due.setPaidAmount(ZERO);

            due.setStatus(FeeDueStatus.PENDING);
            due.setActive(true);

            dueRepository.save(due);

            generated++;

            generatedAmount = generatedAmount.add(payableAmount);
        }

        return new GenerateFeeDuesResponse(
                month.toString(),
                generated,
                skipped,
                generatedAmount,
                generated == 0
                        ? "No new dues generated. Matching dues may already exist."
                        : "Monthly fee dues generated successfully."
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<FeeDueRowResponse> getDues(
            Long academicSessionId,
            String billingMonth) {

        Long organizationId = requireOrganizationId();

        YearMonth month = parseMonth(billingMonth);

        return dueRepository
                .findAllByOrganizationIdAndAssignmentFeeStructureAcademicSessionIdAndBillingPeriodOrderByDueDateAsc(
                        organizationId,
                        academicSessionId,
                        month.toString()
                )
                .stream()
                .map(this::toDueRow)
                .toList();
    }

    private List<StudentFeeAssignment> eligibleAssignments(
            Long organizationId,
            Long academicSessionId,
            YearMonth month) {

        return assignmentRepository
                .findAllByOrganizationIdOrderByIdDesc(organizationId)
                .stream()
                .filter(a -> Boolean.TRUE.equals(a.getActive()))
                .filter(a -> a.getFeeStructure() != null)
                .filter(a -> a.getFeeStructure()
                        .getAcademicSession() != null)
                .filter(a -> a.getFeeStructure()
                        .getAcademicSession()
                        .getId()
                        .equals(academicSessionId))
                .filter(a -> a.getFeeStructure().getFrequency()
                        == FeeFrequency.MONTHLY)
                .filter(a -> isWithinEffectiveDates(a, month))
                .toList();
    }

    private boolean isWithinEffectiveDates(
            StudentFeeAssignment assignment,
            YearMonth month) {

        LocalDate monthStart = month.atDay(1);
        LocalDate monthEnd = month.atEndOfMonth();

        LocalDate effectiveFrom =
                assignment.getFeeStructure().getEffectiveFrom();

        LocalDate effectiveTo =
                assignment.getFeeStructure().getEffectiveTo();

        if (effectiveFrom != null && monthEnd.isBefore(effectiveFrom)) {
            return false;
        }

        if (effectiveTo != null && monthStart.isAfter(effectiveTo)) {
            return false;
        }

        return true;
    }

    private FeeDueRowResponse toPreviewRow(
            StudentFeeAssignment assignment,
            YearMonth month,
            BigDecimal originalAmount,
            BigDecimal payableAmount) {

        var enrollment = assignment.getEnrollment();
        var student = enrollment.getStudent();
        var structure = assignment.getFeeStructure();

        String name = (
                (student.getFirstName() == null ? "" : student.getFirstName())
                        + " "
                        + (student.getLastName() == null ? "" : student.getLastName())
        ).trim();

        BigDecimal concessionAmount = originalAmount
                .subtract(payableAmount)
                .max(ZERO);

        return new FeeDueRowResponse(
                assignment.getId(),
                enrollment.getId(),
                student.getId(),
                name,
                enrollment.getRollNo(),
                structure.getId(),
                structure.getName(),
                structure.getFeeCategory().getName(),
                month.toString(),
                dueDate(month, structure.getDueDay()),
                payableAmount,
                "NOT_GENERATED",
                originalAmount,
                concessionAmount
        );
    }

    private FeeDueRowResponse toDueRow(StudentFeeDue due) {

        StudentFeeAssignment assignment = due.getAssignment();

        var enrollment = assignment.getEnrollment();
        var student = enrollment.getStudent();
        var structure = assignment.getFeeStructure();

        String name = (
                (student.getFirstName() == null ? "" : student.getFirstName())
                        + " "
                        + (student.getLastName() == null ? "" : student.getLastName())
        ).trim();

        BigDecimal originalAmount = due.getOriginalAmount() != null
                ? due.getOriginalAmount()
                : money(assignment.getAssignedAmount());

        BigDecimal payableAmount = money(due.getAmount());

        BigDecimal concessionAmount = due.getConcessionAmount() != null
                ? due.getConcessionAmount()
                : originalAmount.subtract(payableAmount).max(ZERO);

        return new FeeDueRowResponse(
                assignment.getId(),
                enrollment.getId(),
                student.getId(),
                name,
                enrollment.getRollNo(),
                structure.getId(),
                structure.getName(),
                structure.getFeeCategory().getName(),
                due.getBillingPeriod(),
                due.getDueDate(),
                payableAmount,
                due.getStatus().name(),
                originalAmount,
                concessionAmount
        );
    }

    private BigDecimal calculatePayableAmount(
            StudentFeeAssignment assignment,
            YearMonth month) {

        BigDecimal originalAmount = money(assignment.getAssignedAmount());

        if (originalAmount.compareTo(ZERO) <= 0) {
            return ZERO;
        }

        LocalDate monthStart = month.atDay(1);
        LocalDate monthEnd = month.atEndOfMonth();

        List<DiscountScholarship> concessions =
                concessionRepository
                        .findAllByOrganizationIdAndEnrollmentIdAndStatus(
                                assignment.getOrganization().getId(),
                                assignment.getEnrollment().getId(),
                                ConcessionStatus.APPROVED
                        );

        BigDecimal totalConcession = ZERO;

        for (DiscountScholarship concession : concessions) {

            if (!Boolean.TRUE.equals(concession.getActive())) {
                continue;
            }

            if (concession.getEffectiveFrom() == null) {
                continue;
            }

            if (concession.getEffectiveFrom().isAfter(monthEnd)) {
                continue;
            }

            if (concession.getEffectiveTo() != null
                    && concession.getEffectiveTo().isBefore(monthStart)) {
                continue;
            }

            // A null fee structure means all fee structures.
            if (concession.getFeeStructure() != null
                    && !concession.getFeeStructure().getId()
                    .equals(assignment.getFeeStructure().getId())) {
                continue;
            }

            BigDecimal value = concession.getValue();

            if (value == null || value.compareTo(ZERO) <= 0) {
                continue;
            }

            BigDecimal concessionAmount;

            if (concession.getValueType() == ConcessionValueType.PERCENTAGE) {

                concessionAmount = originalAmount
                        .multiply(value)
                        .divide(ONE_HUNDRED, 2, RoundingMode.HALF_UP);

            } else {

                /*
                 * Fixed concession handling is deliberately limited here.
                 * See the important note below before using fixed concessions
                 * across multiple dues or billing months.
                 */
                concessionAmount = value;
            }

            totalConcession = totalConcession.add(concessionAmount);
        }

        totalConcession = totalConcession.min(originalAmount);

        return originalAmount
                .subtract(totalConcession)
                .max(ZERO)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private LocalDate dueDate(YearMonth month, Integer dueDay) {

        int day = dueDay == null
                ? 1
                : Math.max(1, Math.min(dueDay, month.lengthOfMonth()));

        return month.atDay(day);
    }

    private YearMonth parseMonth(String value) {

        try {
            return YearMonth.parse(value);
        } catch (Exception ex) {
            throw new IllegalArgumentException(
                    "billingMonth must use YYYY-MM format, for example 2026-04."
            );
        }
    }

    private BigDecimal money(BigDecimal value) {
        return value == null
                ? ZERO
                : value.setScale(2, RoundingMode.HALF_UP);
    }

    private Long requireOrganizationId() {

        Long id = currentUserService.getOrganizationId();

        if (id == null) {
            throw new IllegalStateException(
                    "No organization is associated with the logged-in user."
            );
        }

        return id;
    }
}
