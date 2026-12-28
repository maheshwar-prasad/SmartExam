package com.smartexam.classsubject.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.classroom.repository.ClassRoomRepository;
import com.smartexam.classsubject.dto.ClassSubjectRequest;
import com.smartexam.classsubject.dto.ClassSubjectResponse;
import com.smartexam.classsubject.dto.ClassSubjectSearchRequest;
import com.smartexam.classsubject.dto.ClassSubjectUpdateRequest;
import com.smartexam.classsubject.entity.ClassSubject;
import com.smartexam.classsubject.mapper.ClassSubjectMapper;
import com.smartexam.classsubject.repository.ClassSubjectRepository;
import com.smartexam.classsubject.service.ClassSubjectService;
import com.smartexam.classsubject.specification.ClassSubjectSpecification;
import com.smartexam.common.exception.BusinessException;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.subject.entity.Subject;
import com.smartexam.subject.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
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
@Transactional
public class ClassSubjectServiceImpl implements ClassSubjectService {

    private final ClassSubjectRepository classSubjectRepository;
    private final ClassSubjectMapper classSubjectMapper;
    private final OrganizationRepository organizationRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final ClassRoomRepository classRoomRepository;
    private final SubjectRepository subjectRepository;
    private final CurrentUserService currentUserService;

    private Long currentOrganizationId() {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new IllegalStateException(
                    "Authenticated user is not associated with an organization.");
        }
        return organizationId;
    }

    private Organization getOrganization(Long organizationId) {
        return organizationRepository.findById(organizationId)
                .orElseThrow(() -> new BusinessException("Organization not found."));
    }

    private ClassSubject getOrganizationClassSubject(Long id, Long organizationId) {
        return classSubjectRepository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() -> new BusinessException("Class Subject not found."));
    }

    private AcademicSession getOrganizationSession(Long id, Long organizationId) {
        return academicSessionRepository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() -> new BusinessException("Academic Session not found."));
    }

    private ClassRoom getOrganizationClassRoom(Long id, Long organizationId) {
        return classRoomRepository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() -> new BusinessException("Class not found."));
    }

    private Subject getOrganizationSubject(Long id, Long organizationId) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Subject not found."));
        if (subject.getOrganization() == null
                || !organizationId.equals(subject.getOrganization().getId())) {
            throw new BusinessException("Subject not found.");
        }
        return subject;
    }

    private void validateOrganizationConsistency(
            Long organizationId,
            AcademicSession academicSession,
            ClassRoom classRoom,
            Subject subject) {

        if (academicSession.getOrganization() == null
                || !organizationId.equals(academicSession.getOrganization().getId())) {
            throw new BusinessException("Academic Session does not belong to your organization.");
        }
        if (classRoom.getOrganization() == null
                || !organizationId.equals(classRoom.getOrganization().getId())) {
            throw new BusinessException("Class does not belong to your organization.");
        }
        if (subject.getOrganization() == null
                || !organizationId.equals(subject.getOrganization().getId())) {
            throw new BusinessException("Subject does not belong to your organization.");
        }
        if (classRoom.getAcademicSession() != null
                && !academicSession.getId().equals(classRoom.getAcademicSession().getId())) {
            throw new BusinessException("Class does not belong to the selected Academic Session.");
        }
        if (subject.getAcademicSession() != null
                && !academicSession.getId().equals(subject.getAcademicSession().getId())) {
            throw new BusinessException("Subject does not belong to the selected Academic Session.");
        }
    }

    private void validateIds(Long academicSessionId, Long classRoomId, Long subjectId) {
        if (academicSessionId == null || classRoomId == null || subjectId == null) {
            throw new BusinessException("Academic Session, Class and Subject are required.");
        }
    }

    @Override
    public ClassSubjectResponse create(ClassSubjectRequest request) {
        if (request == null) {
            throw new BusinessException("Request cannot be null.");
        }

        Long organizationId = currentOrganizationId();
        validateIds(request.academicSessionId(), request.classRoomId(), request.subjectId());

        Organization organization = getOrganization(organizationId);
        AcademicSession session = getOrganizationSession(request.academicSessionId(), organizationId);
        ClassRoom classRoom = getOrganizationClassRoom(request.classRoomId(), organizationId);
        Subject subject = getOrganizationSubject(request.subjectId(), organizationId);

        validateOrganizationConsistency(organizationId, session, classRoom, subject);

        boolean exists = classSubjectRepository
                .existsByOrganizationIdAndAcademicSessionIdAndClassRoomIdAndSubjectId(
                        organizationId, session.getId(), classRoom.getId(), subject.getId());

        if (exists) {
            throw new BusinessException(
                    "This subject is already assigned to this class for the selected academic session.");
        }

        ClassSubject entity = ClassSubject.builder()
                .organization(organization)
                .academicSession(session)
                .classRoom(classRoom)
                .subject(subject)
                .active(request.active() == null || request.active())
                .build();

        return classSubjectMapper.toResponse(classSubjectRepository.save(entity));
    }

    @Override
    public ClassSubjectResponse update(Long id, ClassSubjectUpdateRequest request) {
        if (id == null || request == null) {
            throw new BusinessException("Class Subject ID and request are required.");
        }

        Long organizationId = currentOrganizationId();
        validateIds(request.academicSessionId(), request.classRoomId(), request.subjectId());

        ClassSubject entity = getOrganizationClassSubject(id, organizationId);
        Organization organization = getOrganization(organizationId);
        AcademicSession session = getOrganizationSession(request.academicSessionId(), organizationId);
        ClassRoom classRoom = getOrganizationClassRoom(request.classRoomId(), organizationId);
        Subject subject = getOrganizationSubject(request.subjectId(), organizationId);

        validateOrganizationConsistency(organizationId, session, classRoom, subject);

        boolean exists = classSubjectRepository
                .existsByOrganizationIdAndAcademicSessionIdAndClassRoomIdAndSubjectIdAndIdNot(
                        organizationId, session.getId(), classRoom.getId(), subject.getId(), id);

        if (exists) {
            throw new BusinessException(
                    "This subject is already assigned to this class for the selected academic session.");
        }

        entity.setOrganization(organization);
        entity.setAcademicSession(session);
        entity.setClassRoom(classRoom);
        entity.setSubject(subject);
        if (request.active() != null) {
            entity.setActive(request.active());
        }

        return classSubjectMapper.toResponse(classSubjectRepository.save(entity));
    }

    @Override
    @Transactional(readOnly = true)
    public ClassSubjectResponse getById(Long id) {
        return classSubjectMapper.toResponse(
                getOrganizationClassSubject(id, currentOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClassSubjectResponse> getAll() {
        Long organizationId = currentOrganizationId();
        return classSubjectRepository.findAllByOrganizationIdOrderByIdAsc(organizationId)
                .stream()
                .map(classSubjectMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ClassSubjectResponse> getPage(
            int page, int size, String sortBy, String direction) {

        Long organizationId = currentOrganizationId();
        Sort.Direction sortDirection = "DESC".equalsIgnoreCase(direction)
                ? Sort.Direction.DESC : Sort.Direction.ASC;
        String safeSortBy = (sortBy == null || sortBy.isBlank()) ? "id" : sortBy;

        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.max(size, 1),
                Sort.by(sortDirection, safeSortBy));

        return classSubjectRepository.findAllByOrganizationId(organizationId, pageable)
                .map(classSubjectMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ClassSubjectResponse> search(ClassSubjectSearchRequest request) {
        if (request == null) {
            throw new BusinessException("Search request cannot be null.");
        }

        Long organizationId = currentOrganizationId();
        int page = request.page() == null ? 0 : Math.max(request.page(), 0);
        int size = request.size() == null ? 10 : Math.max(request.size(), 1);
        String sortBy = (request.sortBy() == null || request.sortBy().isBlank())
                ? "id" : request.sortBy();
        Sort.Direction direction = "DESC".equalsIgnoreCase(request.direction())
                ? Sort.Direction.DESC : Sort.Direction.ASC;

        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));

        Specification<ClassSubject> specification =
                Specification.where(ClassSubjectSpecification.keyword(request.keyword()))
                        .and(ClassSubjectSpecification.organizationId(organizationId))
                        .and(ClassSubjectSpecification.academicSessionId(request.academicSessionId()))
                        .and(ClassSubjectSpecification.classRoomId(request.classRoomId()))
                        .and(ClassSubjectSpecification.subjectId(request.subjectId()))
                        .and(ClassSubjectSpecification.active(request.active()));

        return classSubjectRepository.findAll(specification, pageable)
                .map(classSubjectMapper::toResponse);
    }

    @Override
    public ClassSubjectResponse activate(Long id) {
        ClassSubject entity = getOrganizationClassSubject(id, currentOrganizationId());
        entity.setActive(true);
        return classSubjectMapper.toResponse(classSubjectRepository.save(entity));
    }

    @Override
    public ClassSubjectResponse deactivate(Long id) {
        ClassSubject entity = getOrganizationClassSubject(id, currentOrganizationId());
        entity.setActive(false);
        return classSubjectMapper.toResponse(classSubjectRepository.save(entity));
    }

    @Override
    public void delete(Long id) {
        ClassSubject entity = getOrganizationClassSubject(id, currentOrganizationId());
        entity.setActive(false);
        classSubjectRepository.save(entity);
    }
}
