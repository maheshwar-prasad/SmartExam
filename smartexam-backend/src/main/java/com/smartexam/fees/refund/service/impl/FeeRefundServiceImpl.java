package com.smartexam.fees.refund.service.impl;

import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.fees.collection.entity.FeePayment;
import com.smartexam.fees.collection.repository.FeePaymentRepository;
import com.smartexam.fees.dues.entity.FeeDueStatus;
import com.smartexam.fees.refund.entity.FeeRefundAllocation;
import com.smartexam.fees.refund.repository.FeeRefundAllocationRepository;
import com.smartexam.fees.refund.dto.*;
import com.smartexam.fees.refund.entity.*;
import com.smartexam.fees.refund.repository.FeeRefundRepository;
import com.smartexam.fees.refund.service.FeeRefundService;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class FeeRefundServiceImpl implements FeeRefundService {
    private static final List<FeeRefundStatus> RESERVED_STATUSES =
            List.of(FeeRefundStatus.REQUESTED, FeeRefundStatus.APPROVED, FeeRefundStatus.PROCESSED);

    private final FeeRefundRepository refundRepository;
    private final FeePaymentRepository paymentRepository;
    private final FeeRefundAllocationRepository refundAllocationRepository;
    private final OrganizationRepository organizationRepository;
    private final CurrentUserService currentUserService;

    @Override
    public FeeRefundResponse create(FeeRefundRequest request) {
        Long organizationId = organizationId();
        FeePayment payment = paymentRepository.findByIdAndOrganizationId(request.getPaymentId(), organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Fee payment", request.getPaymentId()));

        BigDecimal alreadyReserved = reservedAmount(payment.getId());
        BigDecimal refundable = payment.getAmount().subtract(alreadyReserved);
        if (request.getAmount().compareTo(BigDecimal.ZERO) <= 0)
            throw new IllegalArgumentException("Refund amount must be greater than zero.");
        if (request.getAmount().compareTo(refundable) > 0)
            throw new IllegalArgumentException("Refund amount exceeds the refundable balance of " + refundable + ".");

        FeeRefund refund = new FeeRefund();
        refund.setOrganization(organizationRepository.findById(organizationId)
                .orElseThrow(() -> new IllegalStateException("Organization not found.")));
        refund.setPayment(payment);
        refund.setRefundNumber("REF-" + java.util.UUID.randomUUID().toString()
                .replace("-", "").substring(0, 16).toUpperCase(Locale.ROOT));
        refund.setAmount(request.getAmount());
        refund.setReason(request.getReason().trim());
        refund.setStatus(FeeRefundStatus.REQUESTED);
        refund.setRequestedAt(LocalDateTime.now());
        refund.setRequestedBy(currentUserService.getUserId());
        return toResponse(refundRepository.save(refund));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<FeeRefundResponse> getAll(String search, String status, int page, int size) {
        if (page < 0 || size < 1 || size > 100)
            throw new IllegalArgumentException("Invalid pagination values.");
        Long organizationId = organizationId();
        String term = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String state = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        List<FeeRefundResponse> rows = refundRepository
                .findAllByOrganizationIdOrderByCreatedAtDesc(organizationId).stream()
                .map(this::toResponse)
                .filter(r -> state.isBlank() || r.getStatus().name().equals(state))
                .filter(r -> term.isBlank() || contains(r.getRefundNumber(), term)
                        || contains(r.getReceiptNumber(), term)
                        || contains(r.getStudentName(), term)
                        || contains(r.getRollNo(), term)
                        || contains(r.getReason(), term))
                .toList();
        Pageable pageable = PageRequest.of(page, size);
        int start = (int) Math.min(pageable.getOffset(), rows.size());
        int end = Math.min(start + size, rows.size());
        return new PageImpl<>(rows.subList(start, end), pageable, rows.size());
    }

    @Override
    @Transactional(readOnly = true)
    public FeeRefundResponse getById(Long id) {
        return toResponse(findOwned(id));
    }

    @Override
    public FeeRefundResponse approve(Long id, FeeRefundDecisionRequest request) {
        FeeRefund refund = findOwned(id);
        requireStatus(refund, FeeRefundStatus.REQUESTED);
        refund.setStatus(FeeRefundStatus.APPROVED);
        refund.setDecisionNotes(notes(request));
        refund.setProcessedBy(currentUserService.getUserId());
        return toResponse(refundRepository.save(refund));
    }

    @Override
    public FeeRefundResponse reject(Long id, FeeRefundDecisionRequest request) {
        FeeRefund refund = findOwned(id);
        requireStatus(refund, FeeRefundStatus.REQUESTED);
        refund.setStatus(FeeRefundStatus.REJECTED);
        refund.setDecisionNotes(notes(request));
        refund.setProcessedBy(currentUserService.getUserId());
        return toResponse(refundRepository.save(refund));
    }

    @Override
    public FeeRefundResponse process(Long id, FeeRefundDecisionRequest request) {
        FeeRefund refund = findOwned(id);
        requireStatus(refund, FeeRefundStatus.APPROVED);

        // Serialize processing for a payment so two refunds cannot consume the same allocation.
        FeePayment payment = paymentRepository.findByIdAndOrganizationIdForUpdate(
                refund.getPayment().getId(), organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Fee payment", refund.getPayment().getId()));
        refund.setPayment(payment);

        List<FeeRefundAllocation> previousAllocations =
                refundAllocationRepository.findProcessedAllocationsByPaymentId(
                        payment.getId()
                );
        BigDecimal remaining = refund.getAmount();

        for (var paymentAllocation : payment.getAllocations()) {
            if (remaining.compareTo(BigDecimal.ZERO) <= 0) break;

            BigDecimal previouslyRefundedForDue = previousAllocations.stream()
                    .filter(a -> a.getDue().getId().equals(paymentAllocation.getDue().getId()))
                    .map(FeeRefundAllocation::getAllocatedAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal refundableFromAllocation = paymentAllocation.getAllocatedAmount()
                    .subtract(previouslyRefundedForDue).max(BigDecimal.ZERO);
            if (refundableFromAllocation.compareTo(BigDecimal.ZERO) <= 0) continue;

            BigDecimal allocationAmount = remaining.min(refundableFromAllocation);
            var due = paymentAllocation.getDue();
            BigDecimal paid = due.getPaidAmount() == null ? BigDecimal.ZERO : due.getPaidAmount();
            if (allocationAmount.compareTo(paid) > 0) {
                throw new IllegalStateException("Refund allocation exceeds the current paid amount for fee due " + due.getId());
            }

            FeeRefundAllocation refundAllocation = new FeeRefundAllocation();
            refundAllocation.setDue(due);
            refundAllocation.setAllocatedAmount(allocationAmount);
            refund.addAllocation(refundAllocation);

            BigDecimal newPaidAmount = paid.subtract(allocationAmount);
            due.setPaidAmount(newPaidAmount);
            if (newPaidAmount.compareTo(BigDecimal.ZERO) <= 0) {
                due.setPaidAmount(BigDecimal.ZERO);
                due.setStatus(FeeDueStatus.PENDING);
            } else if (newPaidAmount.compareTo(due.getAmount()) >= 0) {
                due.setStatus(FeeDueStatus.PAID);
            } else {
                due.setStatus(FeeDueStatus.PARTIALLY_PAID);
            }
            remaining = remaining.subtract(allocationAmount);
        }

        if (remaining.compareTo(BigDecimal.ZERO) > 0) {
            throw new IllegalStateException("Refund cannot be allocated to the original fee dues. Unallocated amount: " + remaining);
        }

        refund.setStatus(FeeRefundStatus.PROCESSED);
        if (request != null && request.getDecisionNotes() != null && !request.getDecisionNotes().isBlank())
            refund.setDecisionNotes(request.getDecisionNotes().trim());
        refund.setProcessedAt(LocalDateTime.now());
        refund.setProcessedBy(currentUserService.getUserId());
        return toResponse(refundRepository.save(refund));
    }

    private BigDecimal reservedAmount(Long paymentId) {
        return refundRepository.findAllByPaymentIdAndStatusIn(paymentId, RESERVED_STATUSES).stream()
                .map(FeeRefund::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private FeeRefund findOwned(Long id) {
        return refundRepository.findByIdAndOrganizationId(id, organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Fee refund", id));
    }

    private void requireStatus(FeeRefund refund, FeeRefundStatus expected) {
        if (refund.getStatus() != expected)
            throw new IllegalStateException("Only " + expected + " refunds can perform this action.");
    }

    private String notes(FeeRefundDecisionRequest request) {
        return request == null || request.getDecisionNotes() == null
                ? null : request.getDecisionNotes().trim();
    }

    private Long organizationId() {
        Long id = currentUserService.getOrganizationId();
        if (id == null) throw new IllegalStateException("No organization is associated with the logged-in user.");
        return id;
    }

    private boolean contains(String value, String term) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(term);
    }

    private FeeRefundResponse toResponse(FeeRefund refund) {
        FeePayment payment = refund.getPayment();
        var allocations = payment.getAllocations();
        String studentName = allocations.stream()
                .map(a -> a.getDue().getAssignment().getEnrollment().getStudent())
                .map(s -> ((s.getFirstName() == null ? "" : s.getFirstName()) + " "
                        + (s.getLastName() == null ? "" : s.getLastName())).trim())
                .distinct().reduce((a, b) -> a + ", " + b).orElse("—");
        String rollNo = allocations.stream()
                .map(a -> a.getDue().getAssignment().getEnrollment().getRollNo())
                .filter(v -> v != null).distinct().reduce((a, b) -> a + ", " + b).orElse("—");
        BigDecimal reserved = reservedAmount(payment.getId());
        BigDecimal balance = payment.getAmount().subtract(reserved).max(BigDecimal.ZERO);
        return new FeeRefundResponse(refund.getId(), refund.getRefundNumber(),
                payment.getId(), payment.getReceiptNumber(), studentName, rollNo,
                payment.getAmount(), reserved, balance, refund.getAmount(), refund.getReason(),
                refund.getStatus(), refund.getDecisionNotes(), refund.getRequestedAt(),
                refund.getProcessedAt());
    }
}
