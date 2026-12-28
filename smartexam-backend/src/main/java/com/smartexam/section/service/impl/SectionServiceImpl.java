package com.smartexam.section.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.classroom.repository.ClassRoomRepository;
import com.smartexam.common.exception.DuplicateResourceException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.section.dto.SectionRequest;
import com.smartexam.section.dto.SectionResponse;
import com.smartexam.section.dto.SectionSearchRequest;
import com.smartexam.section.dto.SectionUpdateRequest;
import com.smartexam.section.entity.Section;
import com.smartexam.section.mapper.SectionMapper;
import com.smartexam.section.repository.SectionRepository;
import com.smartexam.section.service.SectionService;
import com.smartexam.section.specification.SectionSpecification;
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
public class SectionServiceImpl implements SectionService {

    private final SectionRepository repository;
    private final SectionMapper mapper;
    private final OrganizationRepository organizationRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final ClassRoomRepository classRoomRepository;
    private final CurrentUserService currentUserService;

    private Long currentOrganizationId() {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalStateException("Authenticated user is not associated with an organization");
        }
        return organizationId;
    }

    private Section getOrganizationSection(Long id) {
        Long organizationId = currentOrganizationId();

        return repository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Section", id));
    }

    private Organization getOrganization(Long organizationId) {
        return organizationRepository.findById(organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", organizationId));
    }

    private AcademicSession getOrganizationAcademicSession(Long sessionId, Long organizationId) {
        return academicSessionRepository.findByIdAndOrganizationId(sessionId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Academic Session", sessionId));
    }

    private ClassRoom getOrganizationClassRoom(Long classRoomId, Long organizationId) {
        return classRoomRepository.findByIdAndOrganizationId(classRoomId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("ClassRoom", classRoomId));
    }

    private void validateClassRoomSession(ClassRoom classRoom, AcademicSession session) {
        if (classRoom.getAcademicSession() == null
                || !classRoom.getAcademicSession().getId().equals(session.getId())) {
            throw new IllegalArgumentException(
                    "The selected academic session does not belong to the selected class");
        }
    }

    @Override
    public SectionResponse create(SectionRequest request) {
        Long organizationId = currentOrganizationId();

        log.info("Creating Section : {}", request.getName());

        Organization organization = getOrganization(organizationId);
        AcademicSession session =
                getOrganizationAcademicSession(request.getAcademicSessionId(), organizationId);
        ClassRoom classRoom =
                getOrganizationClassRoom(request.getClassRoomId(), organizationId);

        validateClassRoomSession(classRoom, session);

        if (repository.existsByCodeIgnoreCaseAndOrganizationId(
                request.getCode(), organizationId)) {
            throw new DuplicateResourceException("Section Code", request.getCode());
        }

        if (repository.existsByNameIgnoreCaseAndClassRoomId(
                request.getName(), classRoom.getId())) {
            throw new DuplicateResourceException("Section Name", request.getName());
        }

        Section entity = mapper.toEntity(request);
        entity.setOrganization(organization);
        entity.setAcademicSession(session);
        entity.setClassRoom(classRoom);
        entity.setActive(true);

        Section saved = repository.save(entity);

        log.info("Section Created Successfully : {}", saved.getId());
        return mapper.toResponse(saved);
    }

    @Override
    public SectionResponse update(Long id, SectionUpdateRequest request) {
        Long organizationId = currentOrganizationId();

        log.info("Updating Section : {}", id);

        Section entity = getOrganizationSection(id);

        Organization organization = entity.getOrganization();

        ClassRoom targetClassRoom = request.getClassRoomId() != null
                ? getOrganizationClassRoom(request.getClassRoomId(), organizationId)
                : entity.getClassRoom();

        AcademicSession targetSession = request.getAcademicSessionId() != null
                ? getOrganizationAcademicSession(request.getAcademicSessionId(), organizationId)
                : entity.getAcademicSession();

        validateClassRoomSession(targetClassRoom, targetSession);

        if (request.getCode() != null
                && repository.existsByCodeIgnoreCaseAndOrganizationIdAndIdNot(
                request.getCode(), organizationId, id)) {
            throw new DuplicateResourceException("Section Code", request.getCode());
        }

        if (request.getName() != null
                && repository.existsByNameIgnoreCaseAndClassRoomIdAndIdNot(
                request.getName(), targetClassRoom.getId(), id)) {
            throw new DuplicateResourceException("Section Name", request.getName());
        }

        mapper.updateEntity(request, entity);

        // Re-apply trusted, organization-scoped associations after mapping.
        // A request or mapper must never be able to move a section to another tenant.
        entity.setOrganization(organization);
        entity.setClassRoom(targetClassRoom);
        entity.setAcademicSession(targetSession);

        Section updated = repository.save(entity);
        return mapper.toResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public SectionResponse getById(Long id) {
        return mapper.toResponse(getOrganizationSection(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SectionResponse> getAll() {
        return mapper.toResponseList(repository.findByOrganizationId(currentOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SectionResponse> getAll(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort = "DESC".equalsIgnoreCase(direction)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<Section> specification =
                SectionSpecification.hasOrganization(currentOrganizationId());

        return repository.findAll(specification, pageable)
                .map(mapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SectionResponse> search(SectionSearchRequest request) {
        Long organizationId = currentOrganizationId();

        Pageable pageable = PageRequest.of(
                request.getPage(),
                request.getSize(),
                "DESC".equalsIgnoreCase(request.getDirection())
                        ? Sort.by(request.getSortBy()).descending()
                        : Sort.by(request.getSortBy()).ascending());

        Specification<Section> specification =
                SectionSpecification.hasOrganization(organizationId);

        specification = specification.and(
                SectionSpecification.hasKeyword(request.getKeyword()));
        specification = specification.and(
                SectionSpecification.hasAcademicSession(request.getAcademicSessionId()));
        specification = specification.and(
                SectionSpecification.hasClassRoom(request.getClassRoomId()));
        specification = specification.and(
                SectionSpecification.isActive(request.getActive()));

        return repository.findAll(specification, pageable)
                .map(mapper::toResponse);
    }

    @Override
    public SectionResponse activate(Long id) {
        Section entity = getOrganizationSection(id);
        entity.setActive(true);

        Section updated = repository.save(entity);
        log.info("Section Activated : {}", id);

        return mapper.toResponse(updated);
    }

    @Override
    public SectionResponse deactivate(Long id) {
        Section entity = getOrganizationSection(id);
        entity.setActive(false);

        Section updated = repository.save(entity);
        log.info("Section Deactivated : {}", id);

        return mapper.toResponse(updated);
    }

    @Override
    public void delete(Long id) {
        Section entity = getOrganizationSection(id);
        entity.setActive(false);
        repository.save(entity);

        log.info("Section Soft Deleted : {}", id);
    }
}
