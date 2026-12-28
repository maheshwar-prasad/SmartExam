package com.smartexam.classroom.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.classroom.dto.ClassRoomRequest;
import com.smartexam.classroom.dto.ClassRoomResponse;
import com.smartexam.classroom.dto.ClassRoomSearchRequest;
import com.smartexam.classroom.dto.ClassRoomUpdateRequest;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.classroom.mapper.ClassRoomMapper;
import com.smartexam.classroom.repository.ClassRoomRepository;
import com.smartexam.classroom.service.ClassRoomService;
import com.smartexam.classroom.specification.ClassRoomSpecification;
import com.smartexam.common.exception.DuplicateResourceException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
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
public class ClassRoomServiceImpl implements ClassRoomService {

    private final ClassRoomRepository repository;
    private final ClassRoomMapper mapper;
    private final OrganizationRepository organizationRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final CurrentUserService currentUserService;

    /**
     * Always derive the tenant from the authenticated user.
     * Never use an organization ID supplied by the client as the security boundary.
     */
    private Long currentOrganizationId() {
        return currentUserService.getOrganizationId();
    }

    /**
     * Loads a classroom only when it belongs to the authenticated organization.
     */
    private ClassRoom getOrganizationClassRoom(Long id) {
        Long organizationId = currentOrganizationId();

        return repository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("ClassRoom", id));
    }

    /**
     * Loads an academic session only when it belongs to the authenticated organization.
     */
    private AcademicSession getOrganizationAcademicSession(Long sessionId) {
        Long organizationId = currentOrganizationId();

        return academicSessionRepository
                .findByIdAndOrganizationId(sessionId, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Academic Session", sessionId));
    }

    @Override
    public ClassRoomResponse create(ClassRoomRequest request) {

        Long organizationId = currentOrganizationId();

        log.info(
                "Creating ClassRoom: {} for organization {}",
                request.getName(),
                organizationId
        );

        if (repository.existsByCodeIgnoreCaseAndOrganizationId(
                request.getCode(), organizationId)) {
            throw new DuplicateResourceException(
                    "ClassRoom Code", request.getCode());
        }

        if (repository.existsByNameIgnoreCaseAndOrganizationId(
                request.getName(), organizationId)) {
            throw new DuplicateResourceException(
                    "ClassRoom Name", request.getName());
        }

        Organization organization = organizationRepository.findById(organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Organization", organizationId));

        AcademicSession academicSession =
                getOrganizationAcademicSession(request.getAcademicSessionId());

        ClassRoom entity = mapper.toEntity(request);
        entity.setOrganization(organization);
        entity.setAcademicSession(academicSession);
        entity.setActive(true);

        ClassRoom saved = repository.save(entity);

        log.info("ClassRoom created: id={}, organizationId={}",
                saved.getId(), organizationId);

        return mapper.toResponse(saved);
    }

    @Override
    public ClassRoomResponse update(
            Long id,
            ClassRoomUpdateRequest request) {

        Long organizationId = currentOrganizationId();
        log.info("Updating ClassRoom: {} for organization {}", id, organizationId);

        ClassRoom entity = getOrganizationClassRoom(id);

        if (request.getCode() != null
                && repository.existsByCodeIgnoreCaseAndOrganizationIdAndIdNot(
                request.getCode(), organizationId, id)) {
            throw new DuplicateResourceException(
                    "ClassRoom Code", request.getCode());
        }

        if (request.getName() != null
                && repository.existsByNameIgnoreCaseAndOrganizationIdAndIdNot(
                request.getName(), organizationId, id)) {
            throw new DuplicateResourceException(
                    "ClassRoom Name", request.getName());
        }

        if (request.getAcademicSessionId() != null) {
            AcademicSession session =
                    getOrganizationAcademicSession(request.getAcademicSessionId());
            entity.setAcademicSession(session);
        }

        mapper.updateEntity(request, entity);

        // Organization is never changed during an update.

        ClassRoom updated = repository.save(entity);
        return mapper.toResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public ClassRoomResponse getById(Long id) {
        return mapper.toResponse(getOrganizationClassRoom(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClassRoomResponse> getAll() {
        Long organizationId = currentOrganizationId();

        return mapper.toResponseList(
                repository.findByOrganizationId(organizationId));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ClassRoomResponse> getAll(
            int page,
            int size,
            String sortBy,
            String direction) {

        Long organizationId = currentOrganizationId();

        Sort sort = "DESC".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<ClassRoom> specification =
                ClassRoomSpecification.hasOrganization(organizationId);

        return repository.findAll(specification, pageable)
                .map(mapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ClassRoomResponse> search(ClassRoomSearchRequest request) {

        Long organizationId = currentOrganizationId();

        Pageable pageable = PageRequest.of(
                request.getPage(),
                request.getSize(),
                "DESC".equalsIgnoreCase(request.getDirection())
                        ? Sort.by(request.getSortBy()).descending()
                        : Sort.by(request.getSortBy()).ascending()
        );

        Specification<ClassRoom> specification =
                (root, query, cb) -> cb.conjunction();

        specification = specification
                .and(ClassRoomSpecification.hasKeyword(request.getKeyword()))
                // Ignore request.getOrganizationId(); use authenticated tenant.
                .and(ClassRoomSpecification.hasOrganization(organizationId))
                .and(ClassRoomSpecification.hasAcademicSession(
                        request.getAcademicSessionId()))
                .and(ClassRoomSpecification.isActive(request.getActive()));

        return repository.findAll(specification, pageable)
                .map(mapper::toResponse);
    }

    @Override
    public ClassRoomResponse activate(Long id) {
        ClassRoom entity = getOrganizationClassRoom(id);
        entity.setActive(true);

        ClassRoom updated = repository.save(entity);
        log.info("ClassRoom activated: {}", id);

        return mapper.toResponse(updated);
    }

    @Override
    public ClassRoomResponse deactivate(Long id) {
        ClassRoom entity = getOrganizationClassRoom(id);
        entity.setActive(false);

        ClassRoom updated = repository.save(entity);
        log.info("ClassRoom deactivated: {}", id);

        return mapper.toResponse(updated);
    }

    @Override
    public void delete(Long id) {
        ClassRoom entity = getOrganizationClassRoom(id);
        entity.setActive(false);

        repository.save(entity);
        log.info("ClassRoom soft deleted: {}", id);
    }
}
