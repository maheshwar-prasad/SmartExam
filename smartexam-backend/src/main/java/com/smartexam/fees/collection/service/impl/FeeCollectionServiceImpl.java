package com.smartexam.fees.collection.service.impl;

import com.smartexam.fees.collection.dto.*;
import com.smartexam.fees.collection.entity.FeePayment;
import com.smartexam.fees.collection.entity.FeePaymentAllocation;
import com.smartexam.fees.collection.entity.FeePaymentMethod;
import com.smartexam.fees.collection.repository.FeePaymentRepository;
import com.smartexam.fees.collection.repository.StudentFeeDueCollectionRepository;
import com.smartexam.fees.collection.service.FeeCollectionService;
import com.smartexam.fees.dues.entity.FeeDueStatus;
import com.smartexam.fees.dues.entity.StudentFeeDue;
import com.smartexam.organization.entity.Organization;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class FeeCollectionServiceImpl implements FeeCollectionService {

    private final StudentFeeDueCollectionRepository dueRepository;
    private final FeePaymentRepository paymentRepository;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional(readOnly = true)
    public List<OutstandingFeeDueResponse> getOutstandingDues(String search) {
        Long organizationId = organizationId();
        String term = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);

        return dueRepository.findAllByOrganizationIdAndStatusInOrderByDueDateAscIdAsc(organizationId, List.of(FeeDueStatus.PENDING, FeeDueStatus.PARTIALLY_PAID)).stream().filter(due -> {
            var enrollment = due.getAssignment().getEnrollment();
            var student = enrollment.getStudent();
            String name = ((student.getFirstName() == null ? "" : student.getFirstName()) + " " + (student.getLastName() == null ? "" : student.getLastName())).trim();
            String roll = enrollment.getRollNo() == null ? "" : enrollment.getRollNo();
            return term.isEmpty() || name.toLowerCase(Locale.ROOT).contains(term) || roll.toLowerCase(Locale.ROOT).contains(term);
        }).map(this::toOutstandingResponse).toList();
    }

    @Override
    public FeePaymentResponse collect(CollectFeeRequest request) {
        Long organizationId = organizationId();
        if (request.getDueIds() == null || request.getDueIds().isEmpty()) {
            throw new IllegalArgumentException("Select at least one outstanding fee due.");
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero.");
        }

        List<Long> ids = request.getDueIds().stream().distinct().toList();
        List<StudentFeeDue> dues = dueRepository.findAllByOrganizationIdAndIdInOrderByDueDateAscIdAsc(organizationId, ids);
        if (dues.size() != ids.size()) {
            throw new AccessDeniedException("One or more selected dues do not belong to your organization or do not exist.");
        }

        BigDecimal outstandingTotal = dues.stream().map(this::balance).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (request.getAmount().compareTo(outstandingTotal) > 0) {
            throw new IllegalArgumentException("Payment amount cannot exceed selected dues outstanding balance of " + outstandingTotal);
        }

        FeePayment payment = new FeePayment();
        Organization organization = dues.get(0).getOrganization();
        payment.setOrganization(organization);
        payment.setReceiptNumber("MED-" + UUID.randomUUID().toString().replace("-", "").substring(0, 16).toUpperCase(Locale.ROOT));
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setTransactionReference(blankToNull(request.getTransactionReference()));
        payment.setRemarks(blankToNull(request.getRemarks()));
        payment.setPaidAt(LocalDateTime.now());

        BigDecimal remaining = request.getAmount();
        for (StudentFeeDue due : dues) {
            if (remaining.compareTo(BigDecimal.ZERO) <= 0)
                break;
            if (due.getStatus() == FeeDueStatus.WAIVED || due.getStatus() == FeeDueStatus.CANCELLED || due.getStatus() == FeeDueStatus.PAID) {
                throw new IllegalArgumentException("Selected due " + due.getId() + " is not payable.");
            }
            BigDecimal dueBalance = balance(due);
            if (dueBalance.compareTo(BigDecimal.ZERO) <= 0)
                continue;

            BigDecimal allocated = remaining.min(dueBalance);
            FeePaymentAllocation allocation = new FeePaymentAllocation();
            allocation.setDue(due);
            allocation.setAllocatedAmount(allocated);
            payment.addAllocation(allocation);

            BigDecimal newPaid = due.getPaidAmount().add(allocated);
            due.setPaidAmount(newPaid);
            due.setStatus(newPaid.compareTo(due.getAmount()) >= 0 ? FeeDueStatus.PAID : FeeDueStatus.PARTIALLY_PAID);
            remaining = remaining.subtract(allocated);
        }

        if (remaining.compareTo(BigDecimal.ZERO) != 0) {
            throw new IllegalStateException("Unable to allocate the complete payment amount.");
        }

        FeePayment saved = paymentRepository.save(payment);
        return toPaymentResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public FeePaymentResponse getReceipt(Long paymentId) {
        FeePayment payment = paymentRepository.findByIdAndOrganizationId(paymentId, organizationId()).orElseThrow(() -> new NoSuchElementException("Receipt not found."));
        return toPaymentResponse(payment);
    }

    private OutstandingFeeDueResponse toOutstandingResponse(StudentFeeDue due) {
        var enrollment = due.getAssignment().getEnrollment();
        var student = enrollment.getStudent();
        var structure = due.getAssignment().getFeeStructure();
        String name = ((student.getFirstName() == null ? "" : student.getFirstName()) + " " + (student.getLastName() == null ? "" : student.getLastName())).trim();
        BigDecimal paid = due.getPaidAmount() == null ? BigDecimal.ZERO : due.getPaidAmount();
        return new OutstandingFeeDueResponse(due.getId(), enrollment.getId(), name, enrollment.getRollNo(), due.getBillingPeriod(), structure.getName(), structure.getFeeCategory().getName(), due.getDueDate(), due.getAmount(), paid, balance(due), due.getStatus().name());
    }

    private FeePaymentResponse toPaymentResponse(FeePayment payment) {
        List<FeePaymentAllocationResponse> allocations = payment.getAllocations().stream().map(a -> new FeePaymentAllocationResponse(a.getDue().getId(), a.getDue().getBillingPeriod(), a.getDue().getAssignment().getFeeStructure().getName(), a.getAllocatedAmount())).toList();
        return new FeePaymentResponse(payment.getId(), payment.getReceiptNumber(), payment.getAmount(), payment.getPaymentMethod().name(), payment.getTransactionReference(), payment.getRemarks(), payment.getPaidAt(), allocations);
    }

    private BigDecimal balance(StudentFeeDue due) {
        BigDecimal paid = due.getPaidAmount() == null ? BigDecimal.ZERO : due.getPaidAmount();
        return due.getAmount().subtract(paid).max(BigDecimal.ZERO);
    }

    private Long organizationId() {
        Long id = currentUserService.getOrganizationId();
        if (id == null)
            throw new IllegalStateException("No organization is associated with the logged-in user.");
        return id;
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }


    @Override
    @Transactional(readOnly = true)
    public Page<FeePaymentHistoryResponse> getPaymentHistory(
            String search,
            LocalDate fromDate,
            LocalDate toDate,
            FeePaymentMethod method,
            Pageable pageable) {

        Long orgId = organizationId();

        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new IllegalArgumentException(
                    "From date cannot be after to date.");
        }

        LocalDateTime start = fromDate == null
                ? null : fromDate.atStartOfDay();

        LocalDateTime end = toDate == null
                ? null : toDate.atTime(23, 59, 59, 999999999);

        String term = search == null || search.isBlank()
                ? null : search.trim();

        return paymentRepository.findPaymentHistory(
                orgId, term, start, end, method, pageable
        ).map(this::toHistoryResponse);
    }

    private FeePaymentHistoryResponse toHistoryResponse(FeePayment payment) {

        List<FeePaymentAllocationResponse> allocations =
                payment.getAllocations().stream()
                        .map(a -> new FeePaymentAllocationResponse(
                                a.getDue().getId(),
                                a.getDue().getBillingPeriod(),
                                a.getDue().getAssignment()
                                        .getFeeStructure().getName(),
                                a.getAllocatedAmount()
                        ))
                        .toList();

        String studentNames = payment.getAllocations().stream()
                .map(a -> {
                    var student = a.getDue().getAssignment()
                            .getEnrollment().getStudent();

                    return ((student.getFirstName() == null ? "" :
                            student.getFirstName()) + " " +
                            (student.getLastName() == null ? "" :
                                    student.getLastName())).trim();
                })
                .filter(name -> !name.isBlank())
                .distinct()
                .collect(Collectors.joining(", "));

        String rollNumbers = payment.getAllocations().stream()
                .map(a -> a.getDue().getAssignment()
                        .getEnrollment().getRollNo())
                .filter(Objects::nonNull)
                .distinct()
                .collect(Collectors.joining(", "));

        return new FeePaymentHistoryResponse(
                payment.getId(),
                payment.getReceiptNumber(),
                studentNames,
                rollNumbers,
                payment.getAmount(),
                payment.getPaymentMethod().name(),
                payment.getTransactionReference(),
                payment.getRemarks(),
                payment.getPaidAt(),
                allocations
        );
    }

}
