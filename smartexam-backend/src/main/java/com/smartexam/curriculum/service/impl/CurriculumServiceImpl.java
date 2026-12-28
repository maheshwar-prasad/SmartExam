package com.smartexam.curriculum.service.impl;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.academic.repository.AcademicSessionRepository;
import com.smartexam.classroom.entity.ClassRoom;
import com.smartexam.classroom.repository.ClassRoomRepository;
import com.smartexam.classsubject.entity.ClassSubject;
import com.smartexam.classsubject.repository.ClassSubjectRepository;
import com.smartexam.curriculum.dto.*;
import com.smartexam.curriculum.entity.Curriculum;
import com.smartexam.curriculum.entity.CurriculumSubject;
import com.smartexam.curriculum.mapper.CurriculumMapper;
import com.smartexam.curriculum.repository.CurriculumRepository;
import com.smartexam.curriculum.repository.CurriculumSubjectRepository;
import com.smartexam.curriculum.service.CurriculumService;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CurriculumServiceImpl implements CurriculumService {

    private final CurriculumRepository curriculumRepository;
    private final CurriculumSubjectRepository curriculumSubjectRepository;
    private final CurriculumMapper curriculumMapper;
    private final OrganizationRepository organizationRepository;
    private final AcademicSessionRepository academicSessionRepository;
    private final ClassRoomRepository classRoomRepository;
    private final ClassSubjectRepository classSubjectRepository;
    private final CurrentUserService currentUserService;

    private Long organizationId() {
        Long id = currentUserService.getOrganizationId();
        if (id == null || id <= 0) {
            throw new IllegalStateException("Authenticated organization is not available.");
        }
        return id;
    }

    private Curriculum ownedCurriculum(Long id, Long orgId) {
        if (id == null) throw new IllegalArgumentException("Curriculum ID is required.");
        return curriculumRepository.findByIdAndOrganizationId(id, orgId)
                .orElseThrow(() -> new IllegalArgumentException("Curriculum not found."));
    }

    private AcademicSession ownedSession(Long id, Long orgId) {
        AcademicSession session = academicSessionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Academic session not found."));
        if (session.getOrganization() == null ||
                !orgId.equals(session.getOrganization().getId())) {
            throw new IllegalArgumentException("Academic session does not belong to your organization.");
        }
        return session;
    }

    private ClassRoom ownedClassRoom(Long id, Long orgId) {
        ClassRoom classroom = classRoomRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Class not found."));
        if (classroom.getOrganization() == null ||
                !orgId.equals(classroom.getOrganization().getId())) {
            throw new IllegalArgumentException("Class does not belong to your organization.");
        }
        return classroom;
    }

    private ClassSubject ownedClassSubject(Long id, Curriculum curriculum, Long orgId) {
        if (id == null) throw new IllegalArgumentException("Class subject is required.");
        ClassSubject subject = classSubjectRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Class subject not found."));
        if (subject.getOrganization() == null ||
                !orgId.equals(subject.getOrganization().getId()) ||
                !orgId.equals(curriculum.getOrganization().getId())) {
            throw new IllegalArgumentException("Class subject does not belong to your organization.");
        }
        if (subject.getAcademicSession() == null ||
                !curriculum.getAcademicSession().getId().equals(subject.getAcademicSession().getId()) ||
                subject.getClassRoom() == null ||
                !curriculum.getClassRoom().getId().equals(subject.getClassRoom().getId())) {
            throw new IllegalArgumentException("Subject must belong to the curriculum's class and academic session.");
        }
        return subject;
    }

    private CurriculumSubject ownedCurriculumSubject(Long id, Long orgId) {
        if (id == null) throw new IllegalArgumentException("Curriculum subject ID is required.");
        CurriculumSubject item = curriculumSubjectRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Curriculum subject not found."));
        if (item.getCurriculum() == null ||
                item.getCurriculum().getOrganization() == null ||
                !orgId.equals(item.getCurriculum().getOrganization().getId())) {
            throw new IllegalArgumentException("Curriculum subject not found.");
        }
        return item;
    }

    private void validateRequest(CurriculumRequest request) {
        if (request == null) throw new IllegalArgumentException("Curriculum request is required.");
        if (request.academicSessionId() == null || request.academicSessionId() <= 0)
            throw new IllegalArgumentException("Academic session is required.");
        if (request.classRoomId() == null || request.classRoomId() <= 0)
            throw new IllegalArgumentException("Class is required.");
        if (request.name() == null || request.name().isBlank())
            throw new IllegalArgumentException("Curriculum name is required.");
        if (request.code() == null || request.code().isBlank())
            throw new IllegalArgumentException("Curriculum code is required.");
    }

    @Override
    public CurriculumResponse create(CurriculumRequest request) {
        Long orgId = organizationId();
        validateRequest(request);

        AcademicSession session = ownedSession(request.academicSessionId(), orgId);
        ClassRoom classroom = ownedClassRoom(request.classRoomId(), orgId);

        if (!curriculumRepository.findByOrganizationIdAndAcademicSessionIdAndClassRoomId(
                        orgId, session.getId(), classroom.getId()).stream()
                .noneMatch(c -> c.getCode().equalsIgnoreCase(request.code().trim()))) {
            throw new IllegalArgumentException("Curriculum with the same code already exists for this class and academic session.");
        }

        Organization organization = organizationRepository.findById(orgId)
                .orElseThrow(() -> new IllegalStateException("Authenticated organization not found."));

        Curriculum item = Curriculum.builder()
                .organization(organization)
                .academicSession(session)
                .classRoom(classroom)
                .name(request.name().trim())
                .code(request.code().trim())
                .description(request.description() == null ? null : request.description().trim())
                .build();
        item.setActive(request.active() == null || request.active());
        return curriculumMapper.toResponse(curriculumRepository.save(item));
    }

    @Override
    public CurriculumResponse update(Long id, CurriculumUpdateRequest request) {
        Long orgId = organizationId();
        if (request == null) throw new IllegalArgumentException("Curriculum request is required.");
        Curriculum item = ownedCurriculum(id, orgId);
        if (request.academicSessionId() == null || request.classRoomId() == null ||
                request.name() == null || request.name().isBlank() ||
                request.code() == null || request.code().isBlank()) {
            throw new IllegalArgumentException("Academic session, class, name and code are required.");
        }

        AcademicSession session = ownedSession(request.academicSessionId(), orgId);
        ClassRoom classroom = ownedClassRoom(request.classRoomId(), orgId);

        boolean duplicate = curriculumRepository
                .findByOrganizationIdAndAcademicSessionIdAndClassRoomId(
                        orgId, session.getId(), classroom.getId())
                .stream()
                .anyMatch(c -> !c.getId().equals(id) &&
                        c.getCode().equalsIgnoreCase(request.code().trim()));
        if (duplicate) throw new IllegalArgumentException("Another curriculum with the same code already exists for this class and academic session.");

        item.setAcademicSession(session);
        item.setClassRoom(classroom);
        item.setName(request.name().trim());
        item.setCode(request.code().trim());
        item.setDescription(request.description() == null ? null : request.description().trim());
        if (request.active() != null) item.setActive(request.active());
        return curriculumMapper.toResponse(curriculumRepository.save(item));
    }

    @Override
    @Transactional(readOnly = true)
    public CurriculumResponse getById(Long id) {
        return curriculumMapper.toResponse(ownedCurriculum(id, organizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CurriculumResponse> getAll() {
        return curriculumRepository.findByOrganizationId(organizationId())
                .stream().map(curriculumMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CurriculumResponse> getByOrganization(Long requestedOrganizationId) {
        // Never trust an organization ID supplied by the browser or URL.
        return getAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CurriculumResponse> getByAcademicSession(Long academicSessionId) {
        Long orgId = organizationId();
        return curriculumRepository.findByOrganizationId(orgId).stream()
                .filter(c -> c.getAcademicSession() != null &&
                        c.getAcademicSession().getId().equals(academicSessionId))
                .map(curriculumMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CurriculumResponse> getByClassRoom(Long classRoomId) {
        Long orgId = organizationId();
        return curriculumRepository.findByOrganizationId(orgId).stream()
                .filter(c -> c.getClassRoom() != null &&
                        c.getClassRoom().getId().equals(classRoomId))
                .map(curriculumMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CurriculumResponse> getBySessionAndClass(Long academicSessionId, Long classRoomId) {
        Long orgId = organizationId();
        return curriculumRepository.findByOrganizationId(orgId).stream()
                .filter(c -> c.getAcademicSession() != null &&
                        c.getAcademicSession().getId().equals(academicSessionId) &&
                        c.getClassRoom() != null &&
                        c.getClassRoom().getId().equals(classRoomId))
                .map(curriculumMapper::toResponse).toList();
    }

    @Override
    public CurriculumResponse activate(Long id) {
        Curriculum item = ownedCurriculum(id, organizationId());
        item.setActive(true);
        return curriculumMapper.toResponse(curriculumRepository.save(item));
    }

    @Override
    public CurriculumResponse deactivate(Long id) {
        Curriculum item = ownedCurriculum(id, organizationId());
        item.setActive(false);
        return curriculumMapper.toResponse(curriculumRepository.save(item));
    }

    @Override
    public void delete(Long id) {
        curriculumRepository.delete(ownedCurriculum(id, organizationId()));
    }

    @Override
    public CurriculumSubjectResponse addSubject(Long curriculumId, CurriculumSubjectRequest request) {
        Long orgId = organizationId();
        Curriculum curriculum = ownedCurriculum(curriculumId, orgId);
        if (request == null) throw new IllegalArgumentException("Curriculum subject request is required.");
        ClassSubject classSubject = ownedClassSubject(request.classSubjectId(), curriculum, orgId);

        if (curriculumSubjectRepository.existsByCurriculumIdAndClassSubjectId(curriculumId, request.classSubjectId())) {
            throw new IllegalArgumentException("This subject is already part of the curriculum.");
        }

        CurriculumSubject item = CurriculumSubject.builder()
                .curriculum(curriculum)
                .classSubject(classSubject)
                .sequenceNo(request.sequenceNo())
                .theoryMarks(request.theoryMarks())
                .practicalMarks(request.practicalMarks())
                .passingMarks(request.passingMarks())
                .build();
        item.setActive(request.active() == null || request.active());
        return curriculumMapper.toSubjectResponse(curriculumSubjectRepository.save(item));
    }

    @Override
    public CurriculumSubjectResponse updateSubject(Long curriculumSubjectId, CurriculumSubjectRequest request) {
        Long orgId = organizationId();
        CurriculumSubject item = ownedCurriculumSubject(curriculumSubjectId, orgId);
        if (request == null) throw new IllegalArgumentException("Curriculum subject request is required.");
        ClassSubject classSubject = ownedClassSubject(request.classSubjectId(), item.getCurriculum(), orgId);

        boolean duplicate = curriculumSubjectRepository
                .existsByCurriculumIdAndClassSubjectIdAndIdNot(
                        item.getCurriculum().getId(), request.classSubjectId(), curriculumSubjectId);
        if (duplicate) throw new IllegalArgumentException("This subject is already part of the curriculum.");

        item.setClassSubject(classSubject);
        item.setSequenceNo(request.sequenceNo());
        item.setTheoryMarks(request.theoryMarks());
        item.setPracticalMarks(request.practicalMarks());
        item.setPassingMarks(request.passingMarks());
        if (request.active() != null) item.setActive(request.active());
        return curriculumMapper.toSubjectResponse(curriculumSubjectRepository.save(item));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CurriculumSubjectResponse> getSubjects(Long curriculumId) {
        ownedCurriculum(curriculumId, organizationId());
        return curriculumSubjectRepository.findByCurriculumId(curriculumId).stream()
                .sorted((a, b) -> Integer.compare(a.getSequenceNo(), b.getSequenceNo()))
                .map(curriculumMapper::toSubjectResponse).toList();
    }

    @Override
    public CurriculumSubjectResponse activateSubject(Long curriculumSubjectId) {
        CurriculumSubject item = ownedCurriculumSubject(curriculumSubjectId, organizationId());
        item.setActive(true);
        return curriculumMapper.toSubjectResponse(curriculumSubjectRepository.save(item));
    }

    @Override
    public CurriculumSubjectResponse deactivateSubject(Long curriculumSubjectId) {
        CurriculumSubject item = ownedCurriculumSubject(curriculumSubjectId, organizationId());
        item.setActive(false);
        return curriculumMapper.toSubjectResponse(curriculumSubjectRepository.save(item));
    }

    @Override
    public void deleteSubject(Long curriculumSubjectId) {
        curriculumSubjectRepository.delete(ownedCurriculumSubject(curriculumSubjectId, organizationId()));
    }
}
