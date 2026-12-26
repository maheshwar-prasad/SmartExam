package com.smartexam.examsubject.service.impl;

import com.smartexam.examsubject.dto.ExamSubjectRequest;
import com.smartexam.examsubject.dto.ExamSubjectResponse;
import com.smartexam.examsubject.dto.ExamSubjectSearchRequest;
import com.smartexam.examsubject.entity.ExamSubject;
import com.smartexam.examsubject.mapper.ExamSubjectMapper;
import com.smartexam.examsubject.repository.ExamSubjectRepository;
import com.smartexam.examsubject.service.ExamSubjectService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import com.smartexam.exam.entity.Exam;
import com.smartexam.exam.repository.ExamRepository;
import com.smartexam.academiccalendar.entity.AcademicCalendar;
import com.smartexam.academiccalendar.repository.AcademicCalendarRepository;
import com.smartexam.security.service.CurrentUserService;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@Transactional
public class ExamSubjectServiceImpl
        implements ExamSubjectService {

    private final ExamSubjectRepository examSubjectRepository;

    private final ExamSubjectMapper examSubjectMapper;
    private final ExamRepository examRepository;
    private final AcademicCalendarRepository academicCalendarRepository;
    private final CurrentUserService currentUserService;

    public ExamSubjectServiceImpl(
            ExamSubjectRepository examSubjectRepository,
            ExamSubjectMapper examSubjectMapper, ExamRepository examRepository, AcademicCalendarRepository academicCalendarRepository, CurrentUserService currentUserService) {

        this.examSubjectRepository =
                examSubjectRepository;

        this.examSubjectMapper =
                examSubjectMapper;
        this.examRepository = examRepository;
        this.academicCalendarRepository = academicCalendarRepository;
        this.currentUserService = currentUserService;
    }

    @Override
    public ExamSubjectResponse create(ExamSubjectRequest request) {

        Long organizationId = currentUserService.getOrganizationId();

        validateExamSubject(request, null);

        Exam exam = validateExamOwnership(
                request.getExamId(), organizationId);

        validateExamDate(request.getExamDate(), exam);

        validateScheduleConflict(request, null, exam, organizationId);

        ExamSubject examSubject = examSubjectMapper.toEntity(request);

        // Never trust organizationId supplied by Angular.
        examSubject.setOrganizationId(organizationId);

        ExamSubject savedExamSubject =
                examSubjectRepository.save(examSubject);

        return examSubjectMapper.toResponse(savedExamSubject);
    }

    @Override
    public ExamSubjectResponse update(
            Long id,
            ExamSubjectRequest request) {

        Long organizationId = currentUserService.getOrganizationId();

        ExamSubject examSubject = findById(id);

        validateExamSubject(request, id);

        Exam exam = validateExamOwnership(
                request.getExamId(), organizationId);

        validateExamDate(request.getExamDate(), exam);

        validateScheduleConflict(
                request, id, exam, organizationId);

        examSubjectMapper.updateEntity(request, examSubject);

        // Prevent cross-tenant modification.
        examSubject.setOrganizationId(organizationId);

        ExamSubject updatedExamSubject =
                examSubjectRepository.save(examSubject);

        return examSubjectMapper.toResponse(updatedExamSubject);
    }
    private Exam validateExamOwnership(
            Long examId,
            Long organizationId) {

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Examination not found."));

        if (!exam.getOrganizationId().equals(organizationId)) {
            throw new IllegalArgumentException(
                    "You cannot schedule an examination belonging to another organization.");
        }

        if (!Boolean.TRUE.equals(exam.getActive())) {
            throw new IllegalArgumentException(
                    "Cannot schedule a subject for an inactive examination.");
        }

        return exam;
    }
    private void validateExamDate(
            LocalDate examDate,
            Exam exam) {

        if (examDate.isBefore(exam.getStartDate())
                || examDate.isAfter(exam.getEndDate())) {

            throw new IllegalArgumentException(
                    "Examination subject date must be between "
                            + exam.getStartDate()
                            + " and "
                            + exam.getEndDate() + ".");
        }
    }
    private void validateScheduleConflict(
            ExamSubjectRequest request,
            Long currentId,
            Exam requestedExam,
            Long organizationId) {

        LocalDate examDate = request.getExamDate();

        // 1. Check active examination schedules on the same date.
        List<ExamSubject> existingSchedules =
                examSubjectRepository
                        .findByOrganizationIdAndExamDateAndActiveTrue(
                                organizationId, examDate);

        Map<Long, Exam> examsById =
                examRepository.findByOrganizationIdAndActiveTrue(
                                organizationId)
                        .stream()
                        .collect(Collectors.toMap(
                                Exam::getId,
                                Function.identity(),
                                (first, second) -> first
                        ));

        for (ExamSubject existing : existingSchedules) {

            if (currentId != null
                    && existing.getId().equals(currentId)) {
                continue;
            }

            Exam existingExam = examsById.get(existing.getExamId());

            if (existingExam == null) {
                continue;
            }

            boolean sameClass =
                    requestedExam.getClassRoomId()
                            .equals(existingExam.getClassRoomId());

            boolean sameSection =
                    requestedExam.getSectionId()
                            .equals(existingExam.getSectionId());

            boolean sameSession =
                    requestedExam.getAcademicSessionId()
                            .equals(existingExam.getAcademicSessionId());

            if (!sameClass || !sameSection || !sameSession) {
                continue;
            }

            if (hasTimeOverlap(
                    request.getStartTime(),
                    request.getEndTime(),
                    existing.getStartTime(),
                    existing.getEndTime())) {

                throw new IllegalArgumentException(
                        "Examination schedule conflict! Another subject "
                                + "is already scheduled for this class and section "
                                + "on " + examDate
                                + ". Existing Exam ID: " + existing.getExamId()
                                + ", Subject ID: " + existing.getSubjectId()
                                + ".");
            }
        }

        // 2. Check active holiday events for this organization.
        List<AcademicCalendar> calendarEvents =
                academicCalendarRepository
                        .findByOrganization_IdAndStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByStartDateAsc(
                                organizationId,
                                examDate,
                                examDate);

        for (AcademicCalendar event : calendarEvents) {

            if (!Boolean.TRUE.equals(event.getActive())) {
                continue;
            }

            String eventType = event.getEventType();

            if (eventType != null
                    && eventType.toUpperCase()
                    .contains("HOLIDAY")) {

                throw new IllegalArgumentException(
                        "Cannot schedule an examination on a holiday: "
                                + event.getTitle()
                                + " (" + event.getStartDate()
                                + " to " + event.getEndDate() + ").");
            }
        }
    }
    private boolean hasTimeOverlap(
            LocalTime newStart,
            LocalTime newEnd,
            LocalTime existingStart,
            LocalTime existingEnd) {

        // Missing times cannot safely establish non-overlap.
        if (newStart == null || newEnd == null
                || existingStart == null || existingEnd == null) {
            return true;
        }

        return newStart.isBefore(existingEnd)
                && newEnd.isAfter(existingStart);
    }

    @Override
    @Transactional(readOnly = true)
    public ExamSubjectResponse getById(
            Long id) {

        return examSubjectMapper.toResponse(
                findById(id)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExamSubjectResponse> getAll() {

        Long organizationId = currentUserService.getOrganizationId();

        return examSubjectMapper.toResponseList(
                examSubjectRepository
                        .findByOrganizationIdAndActiveTrue(organizationId)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExamSubjectResponse> getByExamId(Long examId) {

        Long organizationId = currentUserService.getOrganizationId();

        validateExamOwnership(examId, organizationId);

        return examSubjectMapper.toResponseList(
                examSubjectRepository
                        .findByOrganizationIdAndExamIdAndActiveTrue(
                                organizationId, examId)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExamSubjectResponse> getBySubjectId(Long subjectId) {

        Long organizationId = currentUserService.getOrganizationId();

        return examSubjectMapper.toResponseList(
                examSubjectRepository
                        .findByOrganizationIdAndSubjectIdAndActiveTrue(
                                organizationId, subjectId)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExamSubjectResponse> getByOrganizationId(Long organizationId) {

        Long currentOrganizationId =
                currentUserService.getOrganizationId();

        return examSubjectMapper.toResponseList(
                examSubjectRepository
                        .findByOrganizationIdAndActiveTrue(
                                currentOrganizationId)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ExamSubjectResponse> getPage(int page, int size) {

        Long organizationId = currentUserService.getOrganizationId();

        Pageable pageable = PageRequest.of(page, size);

        return examSubjectRepository
                .findByOrganizationIdAndActiveTrue(
                        organizationId, pageable)
                .map(examSubjectMapper::toResponse);
    }

    @Override
    public ExamSubjectResponse activate(
            Long id) {

        ExamSubject examSubject =
                findById(id);

        examSubject.setActive(true);

        ExamSubject updatedExamSubject =
                examSubjectRepository.save(examSubject);

        return examSubjectMapper.toResponse(
                updatedExamSubject
        );
    }

    @Override
    public ExamSubjectResponse deactivate(
            Long id) {

        ExamSubject examSubject =
                findById(id);

        examSubject.setActive(false);

        ExamSubject updatedExamSubject =
                examSubjectRepository.save(examSubject);

        return examSubjectMapper.toResponse(
                updatedExamSubject
        );
    }

    @Override
    public void delete(Long id) {

        ExamSubject examSubject =
                findById(id);

        examSubjectRepository.delete(examSubject);
    }

    /**
     * Find ExamSubject by ID.
     */
    private ExamSubject findById(Long id) {

        Long organizationId = currentUserService.getOrganizationId();

        return examSubjectRepository
                .findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Exam subject not found with id: " + id));
    }

    /**
     * Main business validations.
     */
    private void validateExamSubject(
            ExamSubjectRequest request,
            Long id) {

        validateDuplicate(
                request,
                id
        );

        validateMarks(request);

        validateExamTime(request);

        /*
         * Cross-module validations will be added
         * using your existing repositories/services:
         *
         * 1. Organization exists
         * 2. Exam exists
         * 3. Subject exists
         * 4. Exam belongs to Organization
         * 5. Subject belongs to Organization
         * 6. Exam date must be between
         *    Exam.startDate and Exam.endDate
         */
    }

    /**
     * Prevent duplicate subject assignment
     * for the same exam.
     */
    private void validateDuplicate(
            ExamSubjectRequest request,
            Long id) {

        boolean exists;

        if (id == null) {

            exists = examSubjectRepository
                    .existsByExamIdAndSubjectId(
                            request.getExamId(),
                            request.getSubjectId()
                    );

        } else {

            exists = examSubjectRepository
                    .existsByExamIdAndSubjectIdAndIdNot(
                            request.getExamId(),
                            request.getSubjectId(),
                            id
                    );
        }

        if (exists) {

            throw new IllegalArgumentException(
                    "This subject is already assigned "
                            + "to the selected exam."
            );
        }
    }

    /**
     * Passing marks cannot exceed maximum marks.
     */
    private void validateMarks(
            ExamSubjectRequest request) {

        if (request.getPassingMarks()
                .compareTo(
                        request.getMaximumMarks()
                ) > 0) {

            throw new IllegalArgumentException(
                    "Passing marks cannot be greater "
                            + "than maximum marks."
            );
        }
    }

    /**
     * End time must be after start time.
     */
    private void validateExamTime(
            ExamSubjectRequest request) {

        if (request.getStartTime() != null
                && request.getEndTime() != null
                && !request.getEndTime()
                .isAfter(
                        request.getStartTime()
                )) {

            throw new IllegalArgumentException(
                    "End time must be after start time."
            );
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ExamSubjectResponse> search(
            ExamSubjectSearchRequest request,
            int page,
            int size) {

        Pageable pageable =
                PageRequest.of(page, size);


        Long organizationId = currentUserService.getOrganizationId();

        Specification<ExamSubject> specification =
                (root, query, criteriaBuilder) ->
                        criteriaBuilder.equal(
                                root.get("organizationId"),
                                organizationId
                        );

        if (request.getExamId() != null) {

            specification = specification.and(
                    (root, query, criteriaBuilder) ->
                            criteriaBuilder.equal(
                                    root.get("examId"),
                                    request.getExamId()
                            )
            );
        }

        if (request.getSubjectId() != null) {

            specification = specification.and(
                    (root, query, criteriaBuilder) ->
                            criteriaBuilder.equal(
                                    root.get("subjectId"),
                                    request.getSubjectId()
                            )
            );
        }

        if (request.getExamDate() != null) {

            specification = specification.and(
                    (root, query, criteriaBuilder) ->
                            criteriaBuilder.equal(
                                    root.get("examDate"),
                                    request.getExamDate()
                            )
            );
        }

        if (request.getActive() != null) {

            specification = specification.and(
                    (root, query, criteriaBuilder) ->
                            criteriaBuilder.equal(
                                    root.get("active"),
                                    request.getActive()
                            )
            );
        }

        return examSubjectRepository
                .findAll(specification, pageable)
                .map(examSubjectMapper::toResponse);
    }
}