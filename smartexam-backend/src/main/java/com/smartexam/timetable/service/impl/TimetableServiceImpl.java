
package com.smartexam.timetable.service.impl;

import com.smartexam.common.enums.DayOfWeek;
import com.smartexam.common.exception.BusinessException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.teacherSubjectAssignment.entity.TeacherSubjectAssignment;
import com.smartexam.teacherSubjectAssignment.repository.TeacherSubjectAssignmentRepository;
import com.smartexam.timetable.dto.TimetableRequest;
import com.smartexam.timetable.dto.TimetableResponse;
import com.smartexam.timetable.dto.TimetableSearchRequest;
import com.smartexam.timetable.dto.TimetableUpdateRequest;
import com.smartexam.timetable.entity.Timetable;
import com.smartexam.timetable.mapper.TimetableMapper;
import com.smartexam.timetable.repository.TimetableRepository;
import com.smartexam.timetable.service.TimetableService;
import com.smartexam.timetable.specification.TimetableSpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class TimetableServiceImpl implements TimetableService {

    private final TimetableRepository repository;
    private final TimetableMapper mapper;

    private final TeacherSubjectAssignmentRepository
            teacherSubjectAssignmentRepository;

    private final CurrentUserService currentUserService;

    /*
     * =========================================================
     * CREATE TIMETABLE
     * =========================================================
     */

    @Override
    public TimetableResponse create(TimetableRequest request) {

        Long organizationId =
                currentUserService.getOrganizationId();

        log.info(
                "Creating timetable. organizationId={}, assignmentId={}, day={}",
                organizationId,
                request.getTeacherSubjectAssignmentId(),
                request.getDayOfWeek()
        );

        TeacherSubjectAssignment assignment =
                getTeacherSubjectAssignment(
                        request.getTeacherSubjectAssignmentId(),
                        organizationId
                );

        validateAssignmentActive(assignment);

        validateTimeRange(
                request.getStartTime(),
                request.getEndTime()
        );

        validateCreateConflicts(
                organizationId,
                assignment,
                request.getDayOfWeek(),
                request.getStartTime(),
                request.getEndTime(),
                request.getRoomNumber()
        );

        Timetable timetable = mapper.toEntity(request);

        timetable.setTeacherSubjectAssignment(assignment);
        timetable.setActive(true);

        Timetable saved = repository.save(timetable);

        log.info(
                "Timetable created successfully. organizationId={}, timetableId={}",
                organizationId,
                saved.getId()
        );

        return mapper.toResponse(saved);
    }

    /*
     * =========================================================
     * UPDATE TIMETABLE
     * =========================================================
     */

    @Override
    public TimetableResponse update(
            Long id,
            TimetableUpdateRequest request) {

        Long organizationId =
                currentUserService.getOrganizationId();

        log.info(
                "Updating timetable. organizationId={}, timetableId={}",
                organizationId,
                id
        );

        Timetable timetable =
                getTimetable(id, organizationId);

        TeacherSubjectAssignment assignment =
                request.getTeacherSubjectAssignmentId() != null
                        ? getTeacherSubjectAssignment(
                        request.getTeacherSubjectAssignmentId(),
                        organizationId
                )
                        : timetable.getTeacherSubjectAssignment();

        validateAssignmentActive(assignment);

        DayOfWeek dayOfWeek =
                request.getDayOfWeek() != null
                        ? request.getDayOfWeek()
                        : timetable.getDayOfWeek();

        LocalTime startTime =
                request.getStartTime() != null
                        ? request.getStartTime()
                        : timetable.getStartTime();

        LocalTime endTime =
                request.getEndTime() != null
                        ? request.getEndTime()
                        : timetable.getEndTime();

        String roomNumber =
                request.getRoomNumber() != null
                        ? request.getRoomNumber()
                        : timetable.getRoomNumber();

        Boolean active =
                request.getActive() != null
                        ? request.getActive()
                        : timetable.getActive();

        validateTimeRange(startTime, endTime);

        /*
         * Validate conflicts only when the timetable
         * will remain active.
         */
        if (Boolean.TRUE.equals(active)) {

            validateUpdateConflicts(
                    organizationId,
                    id,
                    assignment,
                    dayOfWeek,
                    startTime,
                    endTime,
                    roomNumber
            );
        }

        timetable.setTeacherSubjectAssignment(assignment);
        timetable.setDayOfWeek(dayOfWeek);
        timetable.setStartTime(startTime);
        timetable.setEndTime(endTime);
        timetable.setRoomNumber(roomNumber);
        timetable.setActive(active);

        Timetable updated = repository.save(timetable);

        log.info(
                "Timetable updated successfully. organizationId={}, timetableId={}",
                organizationId,
                updated.getId()
        );

        return mapper.toResponse(updated);
    }

    /*
     * =========================================================
     * GET TIMETABLE BY ID
     * =========================================================
     */

    @Override
    @Transactional(readOnly = true)
    public TimetableResponse getById(Long id) {

        Long organizationId =
                currentUserService.getOrganizationId();

        return mapper.toResponse(
                getTimetable(id, organizationId)
        );
    }

    /*
     * =========================================================
     * GET ALL ACTIVE TIMETABLES
     * =========================================================
     */

    @Override
    @Transactional(readOnly = true)
    public List<TimetableResponse> getAll() {

        Long organizationId =
                currentUserService.getOrganizationId();

        return mapper.toResponseList(
                repository.findAllActiveByOrganizationId(
                        organizationId
                )
        );
    }

    /*
     * =========================================================
     * GET ALL TIMETABLES WITH PAGINATION
     * =========================================================
     */

    @Override
    @Transactional(readOnly = true)
    public Page<TimetableResponse> getAll(
            int page,
            int size,
            String sortBy,
            String direction) {

        Long organizationId =
                currentUserService.getOrganizationId();

        Sort sort = createSort(sortBy, direction);

        PageRequest pageRequest =
                PageRequest.of(page, size, sort);

        Specification<Timetable> organizationSpecification =
                (root, query, criteriaBuilder) ->
                        criteriaBuilder.equal(
                                root.get("teacherSubjectAssignment")
                                        .get("academicSession")
                                        .get("organization")
                                        .get("id"),
                                organizationId
                        );

        return repository.findAll(
                        organizationSpecification,
                        pageRequest
                )
                .map(mapper::toResponse);
    }

    /*
     * =========================================================
     * SEARCH TIMETABLES
     * =========================================================
     */

    @Override
    @Transactional(readOnly = true)
    public Page<TimetableResponse> search(
            TimetableSearchRequest request) {

        Long organizationId =
                currentUserService.getOrganizationId();

        Sort sort = createSort(
                request.getSortBy(),
                request.getDirection()
        );

        PageRequest pageRequest =
                PageRequest.of(
                        request.getPage(),
                        request.getSize(),
                        sort
                );

        /*
         * Existing search filters.
         */
        Specification<Timetable> filterSpecification =
                TimetableSpecification.withFilters(request);

        /*
         * Organization-level data isolation.
         */
        Specification<Timetable> organizationSpecification =
                (root, query, criteriaBuilder) ->
                        criteriaBuilder.equal(
                                root.get("teacherSubjectAssignment")
                                        .get("academicSession")
                                        .get("organization")
                                        .get("id"),
                                organizationId
                        );

        Specification<Timetable> finalSpecification =
                filterSpecification.and(organizationSpecification);

        return repository.findAll(
                        finalSpecification,
                        pageRequest
                )
                .map(mapper::toResponse);
    }

    /*
     * =========================================================
     * ACTIVATE TIMETABLE
     * =========================================================
     */

    @Override
    public TimetableResponse activate(Long id) {

        Long organizationId =
                currentUserService.getOrganizationId();

        Timetable timetable =
                getTimetable(id, organizationId);

        if (Boolean.TRUE.equals(timetable.getActive())) {
            return mapper.toResponse(timetable);
        }

        TeacherSubjectAssignment assignment =
                timetable.getTeacherSubjectAssignment();

        validateAssignmentActive(assignment);

        validateUpdateConflicts(
                organizationId,
                timetable.getId(),
                assignment,
                timetable.getDayOfWeek(),
                timetable.getStartTime(),
                timetable.getEndTime(),
                timetable.getRoomNumber()
        );

        timetable.setActive(true);

        return mapper.toResponse(
                repository.save(timetable)
        );
    }

    /*
     * =========================================================
     * DEACTIVATE TIMETABLE
     * =========================================================
     */

    @Override
    public TimetableResponse deactivate(Long id) {

        Long organizationId =
                currentUserService.getOrganizationId();

        Timetable timetable =
                getTimetable(id, organizationId);

        if (Boolean.FALSE.equals(timetable.getActive())) {
            return mapper.toResponse(timetable);
        }

        timetable.setActive(false);

        return mapper.toResponse(
                repository.save(timetable)
        );
    }

    /*
     * =========================================================
     * DELETE TIMETABLE
     * =========================================================
     */

    @Override
    public void delete(Long id) {

        Long organizationId =
                currentUserService.getOrganizationId();

        Timetable timetable =
                getTimetable(id, organizationId);

        repository.delete(timetable);

        log.info(
                "Timetable deleted successfully. organizationId={}, timetableId={}",
                organizationId,
                id
        );
    }

    /*
     * =========================================================
     * PRIVATE HELPER METHODS
     * =========================================================
     */

    private Timetable getTimetable(
            Long id,
            Long organizationId) {

        return repository
                .findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Timetable",
                                id
                        )
                );
    }

    private TeacherSubjectAssignment getTeacherSubjectAssignment(
            Long id,
            Long organizationId) {

        return teacherSubjectAssignmentRepository
                .findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Teacher Subject Assignment",
                                id
                        )
                );
    }

    private void validateAssignmentActive(
            TeacherSubjectAssignment assignment) {

        if (!Boolean.TRUE.equals(assignment.getActive())) {

            throw new BusinessException(
                    "Teacher Subject Assignment is inactive."
            );
        }
    }

    private void validateTimeRange(
            LocalTime startTime,
            LocalTime endTime) {

        if (startTime == null || endTime == null) {

            throw new BusinessException(
                    "Start time and End time are required."
            );
        }

        if (!startTime.isBefore(endTime)) {

            throw new BusinessException(
                    "Start time must be before End time."
            );
        }
    }

    /*
     * =========================================================
     * CREATE CONFLICT VALIDATION
     * =========================================================
     */

    private void validateCreateConflicts(
            Long organizationId,
            TeacherSubjectAssignment assignment,
            DayOfWeek dayOfWeek,
            LocalTime startTime,
            LocalTime endTime,
            String roomNumber) {

        boolean teacherConflict =
                repository.existsTeacherTimeConflict(
                        organizationId,
                        assignment.getTeacher().getId(),
                        dayOfWeek,
                        startTime,
                        endTime
                );

        if (teacherConflict) {

            throw new BusinessException(
                    "Teacher already has another class during this time."
            );
        }

        boolean classConflict =
                repository.existsClassSectionTimeConflict(
                        organizationId,
                        assignment.getClassRoom().getId(),
                        assignment.getSection().getId(),
                        dayOfWeek,
                        startTime,
                        endTime
                );

        if (classConflict) {

            throw new BusinessException(
                    "Class and Section already have another class during this time."
            );
        }

        // Room conflict validation
        if (roomNumber != null && !roomNumber.isBlank()) {

            boolean roomConflict =
                    repository.existsRoomTimeConflict(
                            organizationId,
                            roomNumber.trim(),
                            dayOfWeek,
                            startTime,
                            endTime
                    );

            if (roomConflict) {
                throw new BusinessException(
                        "Room " + roomNumber
                                + " is already booked during this time."
                );
            }
        }
    }

    /*
     * =========================================================
     * UPDATE CONFLICT VALIDATION
     * =========================================================
     */

    private void validateUpdateConflicts(
            Long organizationId,
            Long timetableId,
            TeacherSubjectAssignment assignment,
            DayOfWeek dayOfWeek,
            LocalTime startTime,
            LocalTime endTime,
            String roomNumber) {

        boolean teacherConflict =
                repository.existsTeacherTimeConflictExcludingId(
                        organizationId,
                        timetableId,
                        assignment.getTeacher().getId(),
                        dayOfWeek,
                        startTime,
                        endTime
                );

        if (teacherConflict) {

            throw new BusinessException(
                    "Teacher already has another class during this time."
            );
        }

        boolean classConflict =
                repository.existsClassSectionTimeConflictExcludingId(
                        organizationId,
                        timetableId,
                        assignment.getClassRoom().getId(),
                        assignment.getSection().getId(),
                        dayOfWeek,
                        startTime,
                        endTime
                );

        if (classConflict) {

            throw new BusinessException(
                    "Class and Section already have another class during this time."
            );
        }
        // Room conflict validation
        if (roomNumber != null && !roomNumber.isBlank()) {

            boolean roomConflict =
                    repository.existsRoomTimeConflictExcludingId(
                            organizationId,
                            timetableId,
                            roomNumber.trim(),
                            dayOfWeek,
                            startTime,
                            endTime
                    );

            if (roomConflict) {
                throw new BusinessException(
                        "Room " + roomNumber
                                + " is already booked during this time."
                );
            }
        }
    }

    /*
     * =========================================================
     * SORTING
     * =========================================================
     */

    private Sort createSort(
            String sortBy,
            String direction) {

        if (sortBy == null || sortBy.isBlank()) {
            sortBy = "dayOfWeek";
        }

        Sort.Direction sortDirection =
                "DESC".equalsIgnoreCase(direction)
                        ? Sort.Direction.DESC
                        : Sort.Direction.ASC;

        return Sort.by(sortDirection, sortBy);
    }
}
