package com.smartexam.fees.invoice.service.impl;

import com.smartexam.fees.collection.entity.FeePayment;
import com.smartexam.fees.collection.repository.FeePaymentRepository;
import com.smartexam.fees.invoice.dto.InvoiceReceiptLineResponse;
import com.smartexam.fees.invoice.dto.InvoiceReceiptResponse;
import com.smartexam.fees.invoice.service.InvoiceReceiptService;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InvoiceReceiptServiceImpl implements InvoiceReceiptService {
    private final FeePaymentRepository paymentRepository;
    private final CurrentUserService currentUserService;

    @Override
    public Page<InvoiceReceiptResponse> getAll(String search, Pageable pageable) {
        Long organizationId = requireOrganizationId();
        String term = search == null || search.isBlank() ? null : search.trim();
        return paymentRepository.findPaymentHistory(
                organizationId, term, null, null, null, pageable
        ).map(this::toResponse);
    }

    @Override
    public InvoiceReceiptResponse getByPaymentId(Long paymentId) {
        Long organizationId = requireOrganizationId();
        FeePayment payment = paymentRepository.findByIdAndOrganizationId(paymentId, organizationId)
                .orElseThrow(() -> new java.util.NoSuchElementException("Invoice / receipt not found."));
        return toResponse(payment);
    }

    private InvoiceReceiptResponse toResponse(FeePayment payment) {
        var allocations = payment.getAllocations();
        String studentNames = allocations.stream()
                .map(a -> a.getDue().getAssignment().getEnrollment().getStudent())
                .map(s -> ((s.getFirstName() == null ? "" : s.getFirstName()) + " "
                        + (s.getLastName() == null ? "" : s.getLastName())).trim())
                .filter(name -> !name.isBlank()).distinct().collect(Collectors.joining(", "));
        String rollNumbers = allocations.stream()
                .map(a -> a.getDue().getAssignment().getEnrollment().getRollNo())
                .filter(Objects::nonNull).distinct().collect(Collectors.joining(", "));
        List<InvoiceReceiptLineResponse> items = allocations.stream()
                .map(a -> new InvoiceReceiptLineResponse(
                        a.getDue().getId(),
                        a.getDue().getBillingPeriod(),
                        a.getDue().getAssignment().getFeeStructure().getName(),
                        a.getAllocatedAmount()))
                .toList();

        return new InvoiceReceiptResponse(
                payment.getId(), payment.getReceiptNumber(),
                studentNames.isBlank() ? "—" : studentNames,
                rollNumbers.isBlank() ? "—" : rollNumbers,
                payment.getAmount(), payment.getPaymentMethod().name(),
                payment.getTransactionReference(), payment.getRemarks(),
                payment.getPaidAt(), items);
    }

    private Long requireOrganizationId() {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalStateException("No organization is associated with the logged-in user.");
        }
        return organizationId;
    }
}
