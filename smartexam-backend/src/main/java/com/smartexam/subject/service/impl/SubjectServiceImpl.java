package com.smartexam.subject.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.common.exception.BusinessException;
import com.smartexam.common.exception.DuplicateResourceException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.subject.dto.*;
import com.smartexam.subject.entity.Subject;
import com.smartexam.subject.mapper.SubjectMapper;
import com.smartexam.subject.repository.SubjectRepository;
import com.smartexam.subject.service.SubjectService;
import com.smartexam.subject.specification.SubjectSpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class SubjectServiceImpl implements SubjectService {

    private final SubjectRepository repository;
    private final SubjectMapper mapper;
    private final OrganizationRepository organizationRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final CurrentUserService currentUserService;

    private Long currentOrganizationId() {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalStateException(
                    "Authenticated user is not associated with an organization.");
        }
        return organizationId;
    }

    private Subject getOrganizationSubject(Long id, Long organizationId) {
        return repository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", id));
    }

    private Organization getOrganization(Long organizationId) {
        return organizationRepository.findById(organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", organizationId));
    }

    private AcademicSession getOrganizationSession(Long sessionId, Long organizationId) {
        AcademicSession session = academicSessionRepository.findByIdAndOrganizationId(
                        sessionId, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Academic Session", sessionId));
        return session;
    }

    @Override
    public SubjectResponse create(SubjectRequest request) {
        Long organizationId = currentOrganizationId();
        log.info("Creating Subject {} for organization {}", request.getCode(), organizationId);

        validateMarks(request.getTheoryMarks(),
                request.getPracticalMarks(), request.getPassMarks());

        if (repository.existsByCodeIgnoreCaseAndOrganizationId(
                request.getCode(), organizationId)) {
            throw new DuplicateResourceException("Subject Code", request.getCode());
        }

        AcademicSession session = getOrganizationSession(
                request.getAcademicSessionId(), organizationId);

        if (repository.existsByNameIgnoreCaseAndOrganizationIdAndAcademicSessionId(
                request.getName(), organizationId, session.getId())) {
            throw new DuplicateResourceException("Subject", request.getName());
        }

        Organization organization = getOrganization(organizationId);
        Subject entity = mapper.toEntity(request);
        entity.setOrganization(organization);
        entity.setAcademicSession(session);
        entity.setActive(true);

        Subject saved = repository.save(entity);
        log.info("Subject Created Successfully: id={}, organizationId={}",
                saved.getId(), organizationId);
        return mapper.toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public SubjectResponse getById(Long id) {
        return mapper.toResponse(getOrganizationSubject(id, currentOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SubjectResponse> getAll() {
        return mapper.toResponseList(
                repository.findAllByOrganizationId(currentOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SubjectResponse> getAll(
            int page, int size, String sortBy, String direction) {
        Sort sort = "DESC".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        return repository.findAllByOrganizationId(currentOrganizationId(), pageable)
                .map(mapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SubjectResponse> search(SubjectSearchRequest request) {
        Long organizationId = currentOrganizationId();

        Pageable pageable = PageRequest.of(
                request.getPage(),
                request.getSize(),
                "DESC".equalsIgnoreCase(request.getDirection())
                        ? Sort.by(request.getSortBy()).descending()
                        : Sort.by(request.getSortBy()).ascending());

        // Never trust organizationId supplied in the search body.
        Specification<Subject> specification =
                SubjectSpecification.hasKeyword(request.getKeyword())
                        .and(SubjectSpecification.hasOrganization(organizationId))
                        .and(SubjectSpecification.hasAcademicSession(request.getAcademicSessionId()))
                        .and(SubjectSpecification.isActive(request.getActive()));

        return repository.findAll(specification, pageable)
                .map(mapper::toResponse);
    }

    @Override
    public SubjectResponse activate(Long id) {
        Subject subject = getOrganizationSubject(id, currentOrganizationId());
        subject.setActive(true);
        return mapper.toResponse(repository.save(subject));
    }

    @Override
    public SubjectResponse deactivate(Long id) {
        Subject subject = getOrganizationSubject(id, currentOrganizationId());
        subject.setActive(false);
        return mapper.toResponse(repository.save(subject));
    }

    @Override
    public void delete(Long id) {
        Subject subject = getOrganizationSubject(id, currentOrganizationId());
        subject.setActive(false);
        repository.save(subject);
        log.info("Subject Soft Deleted: {}", id);
    }

    private void validateMarks(Integer theory, Integer practical, Integer pass) {
        int total = (theory == null ? 0 : theory) + (practical == null ? 0 : practical);
        if (pass != null && pass > total) {
            throw new BusinessException(
                    "Pass marks cannot be greater than total marks.");
        }
    }

    @Override
    public SubjectResponse update(Long id, SubjectUpdateRequest request) {
        Long organizationId = currentOrganizationId();
        Subject subject = getOrganizationSubject(id, organizationId);

        Integer theoryMarks = request.getTheoryMarks() != null
                ? request.getTheoryMarks() : subject.getTheoryMarks();
        Integer practicalMarks = request.getPracticalMarks() != null
                ? request.getPracticalMarks() : subject.getPracticalMarks();
        Integer passMarks = request.getPassMarks() != null
                ? request.getPassMarks() : subject.getPassMarks();

        validateMarks(theoryMarks, practicalMarks, passMarks);

        Long academicSessionId = request.getAcademicSessionId() != null
                ? request.getAcademicSessionId()
                : subject.getAcademicSession().getId();

        AcademicSession session = getOrganizationSession(academicSessionId, organizationId);

        if (request.getCode() != null
                && repository.existsByCodeIgnoreCaseAndOrganizationIdAndIdNot(
                request.getCode(), organizationId, id)) {
            throw new DuplicateResourceException("Subject Code", request.getCode());
        }

        String targetName = request.getName() != null
                ? request.getName() : subject.getName();

        if (request.getName() != null
                && repository.existsByNameIgnoreCaseAndOrganizationIdAndAcademicSessionIdAndIdNot(
                targetName, organizationId, academicSessionId, id)) {
            throw new DuplicateResourceException("Subject", targetName);
        }

        // Apply requested editable fields, but preserve authenticated tenant ownership.
        mapper.updateEntity(request, subject);
        subject.setOrganization(getOrganization(organizationId));
        subject.setAcademicSession(session);

        Subject updated = repository.save(subject);
        log.info("Subject Updated Successfully: id={}, organizationId={}",
                updated.getId(), organizationId);
        return mapper.toResponse(updated);
    }
}
