package com.smartexam.syllabus.service;

import com.smartexam.classsubject.entity.ClassSubject;
import com.smartexam.classsubject.repository.ClassSubjectRepository;
import com.smartexam.curriculum.entity.Curriculum;
import com.smartexam.curriculum.repository.CurriculumRepository;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.syllabus.dto.SyllabusRequest;
import com.smartexam.syllabus.dto.SyllabusResponse;
import com.smartexam.syllabus.dto.SyllabusUpdateRequest;
import com.smartexam.syllabus.entity.Syllabus;
import com.smartexam.syllabus.mapper.SyllabusMapper;
import com.smartexam.syllabus.repository.SyllabusRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class SyllabusServiceImpl implements SyllabusService {

    private final SyllabusRepository syllabusRepository;
    private final SyllabusMapper syllabusMapper;
    private final OrganizationRepository organizationRepository;
    private final CurriculumRepository curriculumRepository;
    private final ClassSubjectRepository classSubjectRepository;
    private final CurrentUserService currentUserService;

    private Long currentOrganizationId() {
        Long id = currentUserService.getOrganizationId();
        if (id == null || id <= 0) {
            throw new IllegalStateException("Authenticated organization is not available.");
        }
        return id;
    }

    private void validateRequestedOrganization(Long requestedOrganizationId, Long currentId) {
        if (requestedOrganizationId != null && !currentId.equals(requestedOrganizationId)) {
            throw new IllegalArgumentException("You cannot access another organization's syllabus.");
        }
    }

    private Syllabus ownedSyllabus(Long id, Long organizationId) {
        return syllabusRepository.findByIdAndOrganization_Id(id, organizationId)
                .orElseThrow(() -> new EntityNotFoundException("Syllabus not found: " + id));
    }

    private Curriculum ownedCurriculum(Long id, Long organizationId) {
        Curriculum curriculum = curriculumRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Curriculum not found: " + id));
        if (curriculum.getOrganization() == null ||
                !organizationId.equals(curriculum.getOrganization().getId())) {
            throw new EntityNotFoundException("Curriculum not found: " + id);
        }
        return curriculum;
    }

    private ClassSubject ownedClassSubject(Long id, Long organizationId) {
        ClassSubject classSubject = classSubjectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Class subject not found: " + id));
        if (classSubject.getOrganization() == null ||
                !organizationId.equals(classSubject.getOrganization().getId())) {
            throw new EntityNotFoundException("Class subject not found: " + id);
        }
        return classSubject;
    }

    private void validateClassSubject(Curriculum curriculum, ClassSubject classSubject) {
        if (curriculum.getClassRoom() == null || classSubject.getClassRoom() == null ||
                !curriculum.getClassRoom().getId().equals(classSubject.getClassRoom().getId())) {
            throw new IllegalArgumentException("Class subject does not belong to the curriculum class.");
        }
        if (curriculum.getAcademicSession() == null || classSubject.getAcademicSession() == null ||
                !curriculum.getAcademicSession().getId().equals(classSubject.getAcademicSession().getId())) {
            throw new IllegalArgumentException("Class subject does not belong to the curriculum academic session.");
        }
    }

    @Override
    public SyllabusResponse create(SyllabusRequest request) {
        Long organizationId = currentOrganizationId();
        validateRequestedOrganization(request.organizationId(), organizationId);

        Organization organization = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new EntityNotFoundException("Organization not found: " + organizationId));
        Curriculum curriculum = ownedCurriculum(request.curriculumId(), organizationId);
        ClassSubject classSubject = ownedClassSubject(request.classSubjectId(), organizationId);
        validateClassSubject(curriculum, classSubject);

        Syllabus syllabus = new Syllabus();
        syllabus.setOrganization(organization);
        syllabus.setCurriculum(curriculum);
        syllabus.setClassSubject(classSubject);
        syllabus.setTitle(request.title().trim());
        syllabus.setChapterName(request.chapterName().trim());
        syllabus.setTopicName(request.topicName());
        syllabus.setDescription(request.description());
        syllabus.setSequenceNo(request.sequenceNo());
        syllabus.setEstimatedHours(request.estimatedHours());
        syllabus.setActive(request.active() == null ? true : request.active());

        return syllabusMapper.toResponse(syllabusRepository.save(syllabus));
    }

    @Override
    public SyllabusResponse update(Long id, SyllabusUpdateRequest request) {
        Long organizationId = currentOrganizationId();
        validateRequestedOrganization(request.organizationId(), organizationId);

        Syllabus syllabus = ownedSyllabus(id, organizationId);
        Curriculum curriculum = ownedCurriculum(request.curriculumId(), organizationId);
        ClassSubject classSubject = ownedClassSubject(request.classSubjectId(), organizationId);
        validateClassSubject(curriculum, classSubject);

        syllabus.setCurriculum(curriculum);
        syllabus.setClassSubject(classSubject);
        syllabus.setTitle(request.title().trim());
        syllabus.setChapterName(request.chapterName().trim());
        syllabus.setTopicName(request.topicName());
        syllabus.setDescription(request.description());
        syllabus.setSequenceNo(request.sequenceNo());
        syllabus.setEstimatedHours(request.estimatedHours());
        if (request.active() != null) {
            syllabus.setActive(request.active());
        }
        return syllabusMapper.toResponse(syllabusRepository.save(syllabus));
    }

    @Override
    @Transactional(readOnly = true)
    public SyllabusResponse getById(Long id) {
        return syllabusMapper.toResponse(ownedSyllabus(id, currentOrganizationId()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SyllabusResponse> getAll() {
        return syllabusRepository.findByOrganization_Id(currentOrganizationId())
                .stream().map(syllabusMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SyllabusResponse> getByOrganization(Long requestedOrganizationId) {
        Long organizationId = currentOrganizationId();
        validateRequestedOrganization(requestedOrganizationId, organizationId);
        return syllabusRepository.findByOrganization_Id(organizationId)
                .stream().map(syllabusMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SyllabusResponse> getByCurriculum(Long curriculumId) {
        Long organizationId = currentOrganizationId();
        ownedCurriculum(curriculumId, organizationId);
        return syllabusRepository.findByOrganization_IdAndCurriculum_IdOrderBySequenceNoAsc(
                        organizationId, curriculumId)
                .stream().map(syllabusMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SyllabusResponse> getByClassSubject(Long classSubjectId) {
        Long organizationId = currentOrganizationId();
        ownedClassSubject(classSubjectId, organizationId);
        return syllabusRepository.findByOrganization_IdAndClassSubject_Id(organizationId, classSubjectId)
                .stream().map(syllabusMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SyllabusResponse> getActiveByCurriculum(Long curriculumId) {
        Long organizationId = currentOrganizationId();
        ownedCurriculum(curriculumId, organizationId);
        return syllabusRepository.findByOrganization_IdAndCurriculum_IdAndActiveTrue(
                        organizationId, curriculumId)
                .stream().map(syllabusMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SyllabusResponse> getByCurriculumAndClassSubject(Long curriculumId, Long classSubjectId) {
        Long organizationId = currentOrganizationId();
        Curriculum curriculum = ownedCurriculum(curriculumId, organizationId);
        ClassSubject classSubject = ownedClassSubject(classSubjectId, organizationId);
        validateClassSubject(curriculum, classSubject);
        return syllabusRepository
                .findByOrganization_IdAndCurriculum_IdAndClassSubject_IdOrderBySequenceNoAsc(
                        organizationId, curriculumId, classSubjectId)
                .stream().map(syllabusMapper::toResponse).toList();
    }

    @Override
    public SyllabusResponse activate(Long id) {
        Syllabus syllabus = ownedSyllabus(id, currentOrganizationId());
        syllabus.setActive(true);
        return syllabusMapper.toResponse(syllabusRepository.save(syllabus));
    }

    @Override
    public SyllabusResponse deactivate(Long id) {
        Syllabus syllabus = ownedSyllabus(id, currentOrganizationId());
        syllabus.setActive(false);
        return syllabusMapper.toResponse(syllabusRepository.save(syllabus));
    }

    @Override
    public void delete(Long id) {
        syllabusRepository.delete(ownedSyllabus(id, currentOrganizationId()));
    }
}
