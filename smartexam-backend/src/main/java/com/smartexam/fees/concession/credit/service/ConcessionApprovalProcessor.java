
package com.smartexam.fees.concession.credit.service;

import com.smartexam.fees.collection.entity.FeePaymentAllocation;
import com.smartexam.fees.collection.repository.FeePaymentAllocationRepository;
import com.smartexam.fees.concession.credit.entity.*;
import com.smartexam.fees.concession.credit.repository.*;
import com.smartexam.fees.concession.entity.*;
import com.smartexam.fees.dues.entity.StudentFeeDue;
import com.smartexam.fees.dues.repository.StudentFeeDueRepository;
import com.smartexam.fees.refund.repository.FeeRefundAllocationRepository;
import com.smartexam.organization.repository.OrganizationRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ConcessionApprovalProcessor {

    private static final BigDecimal ZERO = new BigDecimal("0.00");
    private static final BigDecimal ONE_HUNDRED = new BigDecimal("100.00");

    private final StudentFeeDueRepository dueRepository;
    private final FeePaymentAllocationRepository paymentAllocationRepository;
    private final FeeRefundAllocationRepository refundAllocationRepository;
    private final ConcessionCreditPaymentAllocationRepository creditAllocationRepository;
    private final ConcessionCreditRepository creditRepository;
    private final OrganizationRepository organizationRepository;

    /**
     * Applies an approved concession to eligible fee dues.
     *
     * FIXED:
     * One total allowance distributed oldest due first.
     *
     * PERCENTAGE:
     * Calculated independently for each eligible due.
     *
     * UNPAID DUE:
     * Reduces the payable amount.
     *
     * PAID DUE:
     * Creates a concession credit linked to original payment allocations.
     *
     * Original payment and receipt are never modified.
     */
    @Transactional
    public void apply(DiscountScholarship concession, Long organizationId) {

        List<StudentFeeDue> dues =
                dueRepository.findEligibleForConcessionForUpdate(
                        organizationId,
                        concession.getEnrollment().getId(),
                        concession.getFeeStructure() == null
                                ? null
                                : concession.getFeeStructure().getId(),
                        concession.getEffectiveFrom(),
                        concession.getEffectiveTo()
                );

        BigDecimal remainingFixed =
                concession.getValue().setScale(2, RoundingMode.HALF_UP);

        for (StudentFeeDue due : dues) {

            // Idempotency: do not process the same concession and due twice.
            if (creditRepository.existsByConcessionIdAndDueId(
                    concession.getId(), due.getId())) {
                continue;
            }

            BigDecimal alreadyConceded =
                    due.getConcessionAmount() == null
                            ? ZERO
                            : due.getConcessionAmount();

            /*
             * Handle both NULL and ZERO original amounts.
             * A zero original amount must not cause a valid due to be skipped.
             */
            BigDecimal original = due.getOriginalAmount();

            if (original == null || original.compareTo(ZERO) <= 0) {
                original = due.getAmount().add(alreadyConceded);
                due.setOriginalAmount(original);
            }

            BigDecimal remainingFaceValue =
                    original.subtract(alreadyConceded).max(ZERO);

            if (remainingFaceValue.compareTo(ZERO) <= 0) {
                continue;
            }

            BigDecimal requested;

            if (concession.getValueType() == ConcessionValueType.FIXED) {

                if (remainingFixed.compareTo(ZERO) <= 0) {
                    break;
                }

                requested = remainingFixed;

            } else {

                requested = original
                        .multiply(concession.getValue())
                        .divide(ONE_HUNDRED, 2, RoundingMode.HALF_UP);
            }

            requested = requested.min(remainingFaceValue);

            if (requested.compareTo(ZERO) <= 0) {
                continue;
            }

            BigDecimal unpaid = due.getAmount()
                    .subtract(due.getPaidAmount())
                    .max(ZERO);

            BigDecimal paidCreditCapacity = availablePaidCapacity(due);

            /*
             * Apply concession to unpaid balance first.
             * Any remaining eligible concession becomes a credit.
             */
            BigDecimal applicable = requested.min(
                    unpaid.add(paidCreditCapacity)
            );

            if (applicable.compareTo(ZERO) <= 0) {
                continue;
            }

            BigDecimal unpaidReduction =
                    applicable.min(unpaid);

            BigDecimal creditAmount =
                    applicable.subtract(unpaidReduction).max(ZERO);

            // Record the complete concession.
            due.setConcessionAmount(
                    alreadyConceded.add(applicable)
            );

            // Reduce only the unpaid portion.
            // Never reduce the amount below the amount already paid.
            due.setAmount(
                    due.getAmount().subtract(unpaidReduction)
            );

            dueRepository.save(due);

            // Create a separate credit for the already-paid portion.
            if (creditAmount.compareTo(ZERO) > 0) {
                createCredit(
                        concession,
                        due,
                        organizationId,
                        creditAmount
                );
            }

            // Fixed concession is one total allowance, not per month.
            if (concession.getValueType() == ConcessionValueType.FIXED) {

                remainingFixed = remainingFixed.subtract(applicable)
                        .max(ZERO);

                if (remainingFixed.compareTo(ZERO) <= 0) {
                    break;
                }
            }
        }
    }

    /**
     * Calculates how much of the paid amount can still receive
     * concession credit.
     */
    private BigDecimal availablePaidCapacity(StudentFeeDue due) {

        List<FeePaymentAllocation> allocations =
                paymentAllocationRepository
                        .findAllByDueIdAndActiveTrueOrderByCreatedAtAscIdAsc(
                                due.getId()
                        );

        BigDecimal totalAvailable = ZERO;

        for (FeePaymentAllocation allocation : allocations) {

            BigDecimal alreadyRefunded =
                    refundAllocationRepository.sumProcessedRefundByPaymentAndDue(
                            allocation.getPayment().getId(),
                            due.getId()
                    );

            BigDecimal alreadyCredited =
                    creditAllocationRepository.sumCreditedByPaymentAllocation(
                            allocation.getId()
                    );

            BigDecimal available = allocation.getAllocatedAmount()
                    .subtract(alreadyRefunded == null ? ZERO : alreadyRefunded)
                    .subtract(alreadyCredited == null ? ZERO : alreadyCredited)
                    .max(ZERO);

            totalAvailable = totalAvailable.add(available);
        }

        return totalAvailable.min(due.getPaidAmount());
    }

    /**
     * Creates a concession credit and links it to the exact
     * original payment allocation(s).
     */
    private void createCredit(
            DiscountScholarship concession,
            StudentFeeDue due,
            Long organizationId,
            BigDecimal amount) {

        List<FeePaymentAllocation> allocations =
                paymentAllocationRepository
                        .findAllByDueIdAndActiveTrueOrderByCreatedAtAscIdAsc(
                                due.getId()
                        );

        BigDecimal remaining = amount;

        List<ConcessionCreditPaymentAllocation> sourceRows =
                new ArrayList<>();

        for (FeePaymentAllocation allocation : allocations) {

            if (remaining.compareTo(ZERO) <= 0) {
                break;
            }

            BigDecimal refunded =
                    refundAllocationRepository.sumProcessedRefundByPaymentAndDue(
                            allocation.getPayment().getId(),
                            due.getId()
                    );

            BigDecimal credited =
                    creditAllocationRepository.sumCreditedByPaymentAllocation(
                            allocation.getId()
                    );

            BigDecimal available = allocation.getAllocatedAmount()
                    .subtract(refunded == null ? ZERO : refunded)
                    .subtract(credited == null ? ZERO : credited)
                    .max(ZERO);

            BigDecimal take = available.min(remaining);

            if (take.compareTo(ZERO) > 0) {

                ConcessionCreditPaymentAllocation row =
                        new ConcessionCreditPaymentAllocation();

                row.setPaymentAllocation(allocation);
                row.setCreditedAmount(take);
                row.setActive(true);

                sourceRows.add(row);

                remaining = remaining.subtract(take);
            }
        }

        BigDecimal creditedTotal = amount.subtract(remaining);

        if (creditedTotal.compareTo(ZERO) <= 0) {
            return;
        }

        if (creditedTotal.compareTo(amount) != 0) {
            throw new IllegalStateException(
                    "Unable to allocate the complete concession credit. "
                            + "Requested: " + amount
                            + ", allocated: " + creditedTotal
            );
        }

        ConcessionCredit credit = new ConcessionCredit();

        credit.setOrganization(
                organizationRepository.getReferenceById(organizationId)
        );

        credit.setConcession(concession);
        credit.setDue(due);

        credit.setCreditAmount(creditedTotal);
        credit.setRefundedAmount(ZERO);
        credit.setAppliedAmount(ZERO);

        credit.setStatus(ConcessionCreditStatus.AVAILABLE);

        credit.setNotes(
                "Created automatically when concession was approved."
        );

        // Keep original payment reference when there is exactly one source.
        if (sourceRows.size() == 1) {
            credit.setOriginalPayment(
                    sourceRows.get(0)
                            .getPaymentAllocation()
                            .getPayment()
            );
        }

        for (ConcessionCreditPaymentAllocation row : sourceRows) {
            row.setCredit(credit);
        }

        credit.setSourceAllocations(sourceRows);

        creditRepository.save(credit);
    }
}
