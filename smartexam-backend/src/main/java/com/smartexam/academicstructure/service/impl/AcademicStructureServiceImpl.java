package com.smartexam.academicstructure.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.academicstructure.dto.AcademicStructureRequest;
import com.smartexam.academicstructure.dto.AcademicStructureResponse;
import com.smartexam.academicstructure.dto.AcademicStructureUpdateRequest;
import com.smartexam.academicstructure.entity.AcademicStructure;
import com.smartexam.academicstructure.mapper.AcademicStructureMapper;
import com.smartexam.academicstructure.repository.AcademicStructureRepository;
import com.smartexam.academicstructure.service.AcademicStructureService;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.classroom.repository.ClassRoomRepository;
import com.smartexam.common.exception.BusinessException;
import com.smartexam.common.exception.DuplicateResourceException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.section.entity.Section;
import com.smartexam.section.repository.SectionRepository;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AcademicStructureServiceImpl implements AcademicStructureService {

    private final AcademicStructureRepository repository;
    private final AcademicStructureMapper mapper;
    private final OrganizationRepository organizationRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final ClassRoomRepository classRoomRepository;
    private final SectionRepository sectionRepository;
    private final CurrentUserService currentUserService;

    private Long currentOrganizationId() {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new BusinessException("Authenticated user is not associated with an organization.");
        }
        return organizationId;
    }

    private AcademicStructure findOwned(Long id, Long organizationId) {
        return repository.findByIdAndOrganization_Id(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Academic Structure", id));
    }

    private Organization getOrganization(Long organizationId) {
        return organizationRepository.findById(organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Organization", organizationId));
    }

    private AcademicSession getAcademicSession(Long id) {
        return academicSessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Academic Session", id));
    }

    private ClassRoom getClassRoom(Long id) {
        return classRoomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Class Room", id));
    }

    private Section getSection(Long id) {
        return sectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Section", id));
    }

    @Override
    public AcademicStructureResponse create(AcademicStructureRequest request) {
        Long organizationId = currentOrganizationId();
        log.info("Creating Academic Structure for organization: {}, code: {}",
                organizationId, request.code());

        Organization organization = getOrganization(organizationId);
        AcademicSession academicSession = getAcademicSession(request.academicSessionId());
        ClassRoom classRoom = getClassRoom(request.classRoomId());
        Section section = getSection(request.sectionId());

        validateRelationships(organization, academicSession, classRoom, section);
        validateDuplicateCode(organizationId, academicSession.getId(), request.code());

        AcademicStructure entity = AcademicStructure.builder()
                .organization(organization)
                .academicSession(academicSession)
                .classRoom(classRoom)
                .section(section)
                .name(request.name())
                .code(request.code())
                .description(request.description())
                .active(request.active() != null ? request.active() : true)
                .build();

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public AcademicStructureResponse update(Long id, AcademicStructureUpdateRequest request) {
        Long organizationId = currentOrganizationId();
        AcademicStructure entity = findOwned(id, organizationId);

        Organization organization = getOrganization(organizationId);
        AcademicSession academicSession = getAcademicSession(request.academicSessionId());
        ClassRoom classRoom = getClassRoom(request.classRoomId());
        Section section = getSection(request.sectionId());

        validateRelationships(organization, academicSession, classRoom, section);

        if (repository.existsByOrganization_IdAndAcademicSession_IdAndCodeAndIdNot(
                organizationId, academicSession.getId(), request.code(), id)) {
            throw new DuplicateResourceException(
                    "Academic Structure", "Academic structure code already exists.");
        }

        entity.setOrganization(organization);
        entity.setAcademicSession(academicSession);
        entity.setClassRoom(classRoom);
        entity.setSection(section);
        entity.setName(request.name());
        entity.setCode(request.code());
        entity.setDescription(request.description());
        if (request.active() != null) {
            entity.setActive(request.active());
        }

        return mapper.toResponse(repository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public AcademicStructureResponse getById(Long id) {
        return mapper.toResponse(findOwned(id, currentOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AcademicStructureResponse> getAll() {
        return repository.findByOrganization_Id(currentOrganizationId())
                .stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AcademicStructureResponse> getByOrganization(Long ignoredOrganizationId) {
        // The path parameter is intentionally ignored; tenant scope comes from authentication.
        return getAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AcademicStructureResponse> getByAcademicSession(Long academicSessionId) {
        return repository.findByOrganization_IdAndAcademicSession_Id(
                        currentOrganizationId(), academicSessionId)
                .stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AcademicStructureResponse> getByClassRoom(Long classRoomId) {
        return repository.findByOrganization_IdAndClassRoom_Id(
                        currentOrganizationId(), classRoomId)
                .stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AcademicStructureResponse> getBySection(Long sectionId) {
        return repository.findByOrganization_IdAndSection_Id(
                        currentOrganizationId(), sectionId)
                .stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AcademicStructureResponse> getBySessionAndClass(
            Long academicSessionId, Long classRoomId) {
        return repository.findByOrganization_IdAndAcademicSession_IdAndClassRoom_Id(
                        currentOrganizationId(), academicSessionId, classRoomId)
                .stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AcademicStructureResponse> getActiveByOrganization(Long ignoredOrganizationId) {
        return repository.findByOrganization_IdAndActiveTrue(currentOrganizationId())
                .stream().map(mapper::toResponse).toList();
    }

    @Override
    public AcademicStructureResponse activate(Long id) {
        AcademicStructure entity = findOwned(id, currentOrganizationId());
        entity.setActive(true);
        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public AcademicStructureResponse deactivate(Long id) {
        AcademicStructure entity = findOwned(id, currentOrganizationId());
        entity.setActive(false);
        return mapper.toResponse(repository.save(entity));
    }

    @Override
    public void delete(Long id) {
        repository.delete(findOwned(id, currentOrganizationId()));
    }

    private void validateDuplicateCode(Long organizationId, Long academicSessionId, String code) {
        if (repository.existsByOrganization_IdAndAcademicSession_IdAndCode(
                organizationId, academicSessionId, code)) {
            throw new DuplicateResourceException(
                    "Academic Structure", "Academic structure code already exists.");
        }
    }

    private void validateRelationships(Organization organization,
            AcademicSession academicSession,
            ClassRoom classRoom,
            Section section) {
        Long organizationId = organization.getId();

        if (academicSession.getOrganization() == null
                || !organizationId.equals(academicSession.getOrganization().getId())) {
            throw new BusinessException("Academic Session does not belong to your organization.");
        }
        if (classRoom.getOrganization() == null
                || !organizationId.equals(classRoom.getOrganization().getId())) {
            throw new BusinessException("Class Room does not belong to your organization.");
        }
        if (section.getOrganization() == null
                || !organizationId.equals(section.getOrganization().getId())) {
            throw new BusinessException("Section does not belong to your organization.");
        }
        if (section.getClassRoom() == null
                || !section.getClassRoom().getId().equals(classRoom.getId())) {
            throw new BusinessException("Section does not belong to the selected Class Room.");
        }
    }
}
