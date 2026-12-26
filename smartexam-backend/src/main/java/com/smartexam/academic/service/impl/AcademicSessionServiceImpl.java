package com.smartexam.academic.service.impl;

import com.smartexam.academic.dto.AcademicSessionRequest;
import com.smartexam.academic.dto.AcademicSessionResponse;
import com.smartexam.academic.dto.AcademicSessionSearchRequest;
import com.smartexam.academic.dto.AcademicSessionUpdateRequest;
import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.mapper.AcademicSessionMapper;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.academic.service.AcademicSessionService;
import com.smartexam.academic.specification.AcademicSessionSpecification;
import com.smartexam.common.exception.BusinessException;
import com.smartexam.common.exception.DuplicateResourceException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AcademicSessionServiceImpl implements AcademicSessionService {

    private final AcademicSessionRepository repository;
    private final AcademicSessionMapper mapper;
    private final OrganizationRepository organizationRepository;
    private final CurrentUserService currentUserService;

    // ---------------------------------------------------------
    // CREATE
    // ---------------------------------------------------------

    @Override
    public AcademicSessionResponse create(AcademicSessionRequest request) {

        Long organizationId = currentUserService.getOrganizationId();

        log.info(
                "Creating Academic Session: {} for Organization: {}",
                request.getName(),
                organizationId
        );

        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new BusinessException(
                    "Start date must be before end date."
            );
        }

        // Duplicate validation within authenticated organization
        if (repository.existsByCodeIgnoreCaseAndOrganizationId(
                request.getCode(),
                organizationId
        )) {
            throw new DuplicateResourceException(
                    "Academic Session",
                    request.getCode()
            );
        }

        Organization organization = organizationRepository.findById(
                organizationId
        ).orElseThrow(() ->
                new ResourceNotFoundException(
                        "Organization",
                        organizationId
                )
        );

        // Check overlapping sessions within authenticated organization
        List<AcademicSession> overlap =
                repository.findOverlappingSessions(
                        organizationId,
                        request.getStartDate(),
                        request.getEndDate()
                );

        if (!overlap.isEmpty()) {
            throw new BusinessException(
                    "Academic session dates overlap with an existing session."
            );
        }

        // Only one current session per organization
        if (Boolean.TRUE.equals(request.getCurrentSession())) {

            repository.findByOrganizationIdAndCurrentSessionTrue(
                    organizationId
            ).ifPresent(session -> {
                session.setCurrentSession(false);
                repository.save(session);
            });
        }

        AcademicSession entity = mapper.toEntity(request);

        // Never trust organizationId from frontend request
        entity.setOrganization(organization);
        entity.setActive(true);

        AcademicSession saved = repository.save(entity);

        log.info(
                "Academic Session created successfully. ID: {}, Organization: {}",
                saved.getId(),
                organizationId
        );

        return mapper.toResponse(saved);
    }

    // ---------------------------------------------------------
    // UPDATE
    // ---------------------------------------------------------

    @Override
    public AcademicSessionResponse update(
            Long id,
            AcademicSessionUpdateRequest request) {

        Long organizationId = currentUserService.getOrganizationId();

        // Organization-scoped lookup
        AcademicSession session = repository
                .findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Academic Session",
                                id
                        )
                );

        if (request.getStartDate() != null
                && request.getEndDate() != null
                && request.getStartDate().isAfter(request.getEndDate())) {

            throw new BusinessException(
                    "Start date must be before end date."
            );
        }

        // Duplicate code validation
        if (request.getCode() != null
                && repository.existsByCodeIgnoreCaseAndOrganizationIdAndIdNot(
                request.getCode(),
                organizationId,
                id
        )) {

            throw new DuplicateResourceException(
                    "Academic Session",
                    request.getCode()
            );
        }

        // Check overlapping dates
        if (request.getStartDate() != null
                && request.getEndDate() != null) {

            List<AcademicSession> overlap =
                    repository.findOverlappingSessionsForUpdate(
                            id,
                            organizationId,
                            request.getStartDate(),
                            request.getEndDate()
                    );

            if (!overlap.isEmpty()) {
                throw new BusinessException(
                        "Academic session dates overlap with another session."
                );
            }
        }

        // Maintain one current session per organization
        if (Boolean.TRUE.equals(request.getCurrentSession())) {

            repository.findByOrganizationIdAndCurrentSessionTrue(
                    organizationId
            ).ifPresent(existing -> {

                if (!existing.getId().equals(id)) {
                    existing.setCurrentSession(false);
                    repository.save(existing);
                }
            });
        }

        mapper.updateEntity(request, session);

        // Prevent accidental organization reassignment
        session.setOrganization(
                organizationRepository.findById(organizationId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Organization",
                                        organizationId
                                )
                        )
        );

        AcademicSession updated = repository.save(session);

        log.info(
                "Academic Session updated. ID: {}, Organization: {}",
                id,
                organizationId
        );

        return mapper.toResponse(updated);
    }

    // ---------------------------------------------------------
    // GET BY ID
    // ---------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public AcademicSessionResponse getById(Long id) {

        Long organizationId = currentUserService.getOrganizationId();

        AcademicSession entity = repository
                .findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Academic Session",
                                id
                        )
                );

        return mapper.toResponse(entity);
    }

    // ---------------------------------------------------------
    // GET ALL ACTIVE SESSIONS
    // ---------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public List<AcademicSessionResponse> getAll() {

        Long organizationId = currentUserService.getOrganizationId();

        return mapper.toResponseList(
                repository.findAllByOrganizationIdAndActiveTrue(
                        organizationId
                )
        );
    }

    // ---------------------------------------------------------
    // GET ALL PAGINATED
    // ---------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public Page<AcademicSessionResponse> getAll(
            int page,
            int size,
            String sortBy,
            String direction) {

        Long organizationId = currentUserService.getOrganizationId();

        Sort sort = direction.equalsIgnoreCase("DESC")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(
                page,
                size,
                sort
        );

        return repository.findAllByOrganizationId(
                        organizationId,
                        pageable
                )
                .map(mapper::toResponse);
    }

    // ---------------------------------------------------------
    // SEARCH
    // ---------------------------------------------------------

    @Override
    @Transactional(readOnly = true)
    public Page<AcademicSessionResponse> search(
            AcademicSessionSearchRequest request) {

        Long organizationId = currentUserService.getOrganizationId();

        Pageable pageable = PageRequest.of(
                request.getPage(),
                request.getSize(),
                request.getDirection().equalsIgnoreCase("DESC")
                        ? Sort.by(request.getSortBy()).descending()
                        : Sort.by(request.getSortBy()).ascending()
        );

        Specification<AcademicSession> specification =
                (root, query, cb) -> cb.conjunction();

        // Search by name, code or description
        specification = specification.and(
                AcademicSessionSpecification.hasKeyword(
                        request.getKeyword()
                )
        );

        // Always use authenticated organization
        specification = specification.and(
                AcademicSessionSpecification.hasOrganization(
                        organizationId
                )
        );

        // Optional current-session filter
        specification = specification.and(
                AcademicSessionSpecification.isCurrent(
                        request.getCurrentSession()
                )
        );

        // Optional active-status filter
        specification = specification.and(
                AcademicSessionSpecification.isActive(
                        request.getActive()
                )
        );

        return repository.findAll(specification, pageable)
                .map(mapper::toResponse);
    }

    // ---------------------------------------------------------
    // ACTIVATE
    // ---------------------------------------------------------

    @Override
    public AcademicSessionResponse activate(Long id) {

        Long organizationId = currentUserService.getOrganizationId();

        AcademicSession session = repository
                .findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Academic Session",
                                id
                        )
                );

        session.setActive(true);

        return mapper.toResponse(
                repository.save(session)
        );
    }

    // ---------------------------------------------------------
    // DEACTIVATE
    // ---------------------------------------------------------

    @Override
    public AcademicSessionResponse deactivate(Long id) {

        Long organizationId = currentUserService.getOrganizationId();

        AcademicSession session = repository
                .findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Academic Session",
                                id
                        )
                );

        session.setActive(false);

        return mapper.toResponse(
                repository.save(session)
        );
    }

    // ---------------------------------------------------------
    // DELETE (SOFT DELETE)
    // ---------------------------------------------------------

    @Override
    public void delete(Long id) {

        Long organizationId = currentUserService.getOrganizationId();

        AcademicSession session = repository
                .findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Academic Session",
                                id
                        )
                );

        session.setActive(false);

        repository.save(session);

        log.info(
                "Academic Session soft deleted. ID: {}, Organization: {}",
                id,
                organizationId
        );
    }
}