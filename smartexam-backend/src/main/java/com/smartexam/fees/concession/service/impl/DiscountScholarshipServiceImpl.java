package com.smartexam.fees.concession.service.impl;

import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.fees.concession.dto.*;
import com.smartexam.fees.concession.entity.*;
import com.smartexam.fees.concession.repository.DiscountScholarshipRepository;
import com.smartexam.fees.concession.credit.service.ConcessionApprovalProcessor;
import com.smartexam.fees.concession.service.DiscountScholarshipService;
import com.smartexam.fees.structure.entity.FeeStructure;
import com.smartexam.fees.structure.repository.FeeStructureRepository;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.studentenrollment.entity.StudentEnrollment;
import com.smartexam.studentenrollment.repository.StudentEnrollmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class DiscountScholarshipServiceImpl implements DiscountScholarshipService {
    private final DiscountScholarshipRepository repository;
    private final OrganizationRepository organizationRepository;
    private final StudentEnrollmentRepository enrollmentRepository;
    private final FeeStructureRepository feeStructureRepository;
    private final CurrentUserService currentUserService;
    private final ConcessionApprovalProcessor concessionApprovalProcessor;

    @Override
    public DiscountScholarshipResponse create(DiscountScholarshipRequest request) {
        Long orgId = requireOrganizationId();
        validate(request);
        var organization = organizationRepository.findById(orgId)
                .orElseThrow(() -> new IllegalStateException("Organization not found."));
        StudentEnrollment enrollment = enrollmentRepository.findByIdAndOrganizationId(request.getEnrollmentId(), orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Student enrollment", request.getEnrollmentId()));
        FeeStructure structure = findStructure(request.getFeeStructureId(), orgId);
        DiscountScholarship item = new DiscountScholarship();
        item.setOrganization(organization);
        item.setEnrollment(enrollment);
        item.setFeeStructure(structure);
        item.setStatus(ConcessionStatus.PENDING);
        item.setActive(true);
        apply(item, request);
        return toResponse(repository.save(item));
    }

    @Override
    public DiscountScholarshipResponse update(Long id, DiscountScholarshipRequest request) {
        Long orgId = requireOrganizationId();
        DiscountScholarship item = findOwned(id, orgId);
        if (item.getStatus() == ConcessionStatus.APPROVED) {
            throw new IllegalStateException("Approved concessions cannot be edited. Create a new request instead.");
        }
        validate(request);
        StudentEnrollment enrollment = enrollmentRepository.findByIdAndOrganizationId(request.getEnrollmentId(), orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Student enrollment", request.getEnrollmentId()));
        item.setEnrollment(enrollment);
        item.setFeeStructure(findStructure(request.getFeeStructureId(), orgId));
        item.setStatus(ConcessionStatus.PENDING);
        item.setDecisionNotes(null);
        item.setDecidedAt(null);
        apply(item, request);
        return toResponse(repository.save(item));
    }

    @Override
    @Transactional(readOnly = true)
    public DiscountScholarshipResponse getById(Long id) {
        return toResponse(findOwned(id, requireOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<DiscountScholarshipResponse> getAll(String search, String status, Pageable pageable) {
        Long orgId = requireOrganizationId();
        String term = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String state = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        List<DiscountScholarshipResponse> filtered = repository
                .findAllByOrganizationIdOrderByCreatedAtDesc(orgId).stream()
                .map(this::toResponse)
                .filter(r -> state.isBlank() || r.getStatus().name().equals(state))
                .filter(r -> term.isBlank() || contains(r.getStudentName(), term)
                        || contains(r.getRollNo(), term) || contains(r.getTitle(), term)
                        || contains(r.getReason(), term)
                        || contains(r.getFeeStructureName(), term))
                .toList();
        int start = (int) Math.min(pageable.getOffset(), filtered.size());
        int end = Math.min(start + pageable.getPageSize(), filtered.size());
        return new PageImpl<>(filtered.subList(start, end), pageable, filtered.size());
    }

    @Override
    public DiscountScholarshipResponse approve(Long id, ConcessionDecisionRequest request) {
        DiscountScholarship item = findOwned(id, requireOrganizationId());
        ensurePending(item);
        // Apply the concession and create any post-payment credit before approval is committed.
        // The enclosing @Transactional method keeps due updates, credit rows and approval atomic.
        concessionApprovalProcessor.apply(item, requireOrganizationId());
        item.setStatus(ConcessionStatus.APPROVED);
        item.setDecisionNotes(request == null ? null : request.getDecisionNotes());
        item.setDecidedAt(LocalDateTime.now());
        item.setDecidedBy(currentUserService.getUserId());
        return toResponse(repository.save(item));
    }

    @Override
    public DiscountScholarshipResponse reject(Long id, ConcessionDecisionRequest request) {
        DiscountScholarship item = findOwned(id, requireOrganizationId());
        ensurePending(item);
        item.setStatus(ConcessionStatus.REJECTED);
        item.setDecisionNotes(request == null ? null : request.getDecisionNotes());
        item.setDecidedAt(LocalDateTime.now());
        return toResponse(repository.save(item));
    }

    @Override
    public void deactivate(Long id) {
        DiscountScholarship item = findOwned(id, requireOrganizationId());
        item.setActive(false);
        repository.save(item);
    }

    private void validate(DiscountScholarshipRequest request) {
        if (request.getEffectiveFrom() == null)
            throw new IllegalArgumentException("Effective From is required.");
        if (request.getValue() == null || request.getValue().compareTo(BigDecimal.ZERO) <= 0)
            throw new IllegalArgumentException("Concession value must be greater than zero.");
        if (request.getEffectiveTo() != null && request.getEffectiveTo().isBefore(request.getEffectiveFrom()))
            throw new IllegalArgumentException("Effective To cannot be earlier than Effective From.");
        if (request.getValueType() == ConcessionValueType.PERCENTAGE
                && request.getValue().compareTo(new BigDecimal("100")) > 0)
            throw new IllegalArgumentException("Percentage value cannot exceed 100.");
    }

    private void apply(DiscountScholarship item, DiscountScholarshipRequest request) {
        item.setConcessionType(request.getConcessionType());
        item.setTitle(request.getTitle().trim());
        item.setValueType(request.getValueType());
        item.setValue(request.getValue());
        item.setReason(request.getReason().trim());
        item.setEffectiveFrom(request.getEffectiveFrom());
        item.setEffectiveTo(request.getEffectiveTo());
    }

    private FeeStructure findStructure(Long id, Long orgId) {
        if (id == null) return null;
        return feeStructureRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Fee structure", id));
    }

    private DiscountScholarship findOwned(Long id, Long orgId) {
        return repository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("Discount / Scholarship", id));
    }

    private void ensurePending(DiscountScholarship item) {
        if (item.getStatus() != ConcessionStatus.PENDING)
            throw new IllegalStateException("Only pending requests can be approved or rejected.");
    }

    private boolean contains(String value, String term) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(term);
    }

    private Long requireOrganizationId() {
        Long id = currentUserService.getOrganizationId();
        if (id == null) throw new IllegalStateException("No organization is associated with the logged-in user.");
        return id;
    }

    private DiscountScholarshipResponse toResponse(DiscountScholarship c) {
        var student = c.getEnrollment().getStudent();
        String name = ((student.getFirstName() == null ? "" : student.getFirstName()) + " "
                + (student.getLastName() == null ? "" : student.getLastName())).trim();
        return new DiscountScholarshipResponse(c.getId(), c.getEnrollment().getId(),
                student.getId(), name, c.getEnrollment().getRollNo(),
                c.getFeeStructure() == null ? null : c.getFeeStructure().getId(),
                c.getFeeStructure() == null ? "All fee structures" : c.getFeeStructure().getName(),
                c.getConcessionType(), c.getTitle(), c.getValueType(), c.getValue(),
                c.getReason(), c.getEffectiveFrom(), c.getEffectiveTo(), c.getStatus(),
                c.getDecisionNotes(), c.getDecidedAt(), c.getCreatedAt(), c.getActive());
    }
}
