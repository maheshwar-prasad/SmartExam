package com.smartexam.attendance.service.impl;

import com.smartexam.attendance.dto.*;
import com.smartexam.attendance.entity.Attendance;
import com.smartexam.attendance.mapper.AttendanceMapper;
import com.smartexam.attendance.repository.AttendanceRepository;
import com.smartexam.attendance.service.AttendanceService;
import com.smartexam.attendance.specification.AttendanceSpecification;
import com.smartexam.common.enums.AttendanceStatus;
import com.smartexam.common.exception.BusinessException;
import com.smartexam.common.exception.DuplicateResourceException;
import com.smartexam.common.exception.ResourceNotFoundException;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.studentenrollment.entity.StudentEnrollment;
import com.smartexam.studentenrollment.repository.StudentEnrollmentRepository;
import com.smartexam.teacherSubjectAssignment.entity.TeacherSubjectAssignment;
import com.smartexam.teacherSubjectAssignment.repository.TeacherSubjectAssignmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceRepository repository;
    private final AttendanceMapper mapper;

    private final StudentEnrollmentRepository studentEnrollmentRepository;
    private final TeacherSubjectAssignmentRepository teacherSubjectAssignmentRepository;
    private final CurrentUserService currentUserService;


    @Override
    public AttendanceResponse create(AttendanceRequest request) {

        log.info("Creating Attendance for StudentEnrollment={} Date={}",
                request.getStudentEnrollmentId(),
                request.getAttendanceDate());

        // 1. Fetch Student Enrollment
        StudentEnrollment studentEnrollment =
                isSuperAdmin()
                        ? studentEnrollmentRepository.findById(
                                request.getStudentEnrollmentId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Student Enrollment", request.getStudentEnrollmentId()))
                        : studentEnrollmentRepository.findByIdAndOrganizationId(
                                request.getStudentEnrollmentId(),
                                requireOrganizationId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Student Enrollment", request.getStudentEnrollmentId()));

        // 2. Fetch Teacher Subject Assignment
        TeacherSubjectAssignment assignment =
                isSuperAdmin()
                        ? teacherSubjectAssignmentRepository.findById(
                                request.getTeacherSubjectAssignmentId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Teacher Subject Assignment",
                                request.getTeacherSubjectAssignmentId()))
                        : teacherSubjectAssignmentRepository.findByIdAndOrganizationId(
                                request.getTeacherSubjectAssignmentId(),
                                requireOrganizationId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Teacher Subject Assignment",
                                request.getTeacherSubjectAssignmentId()));

        // 3. Validate Organization Ownership
        validateOrganization(
                studentEnrollment,
                assignment
        );

        // 4. Validate Student Enrollment Active Status
        if (!Boolean.TRUE.equals(studentEnrollment.getActive())) {
            throw new BusinessException(
                    "Student Enrollment is inactive.");
        }

        // 5. Validate Teacher Assignment Active Status
        if (!Boolean.TRUE.equals(assignment.getActive())) {
            throw new BusinessException(
                    "Teacher Subject Assignment is inactive.");
        }

        // 6. Validate Academic Session
        if (!studentEnrollment.getAcademicSession().getId()
                .equals(assignment.getAcademicSession().getId())) {

            throw new BusinessException(
                    "Student Enrollment and Teacher Subject Assignment belong to different Academic Sessions.");
        }

        // 7. Validate Classroom
        if (!studentEnrollment.getClassRoom().getId()
                .equals(assignment.getClassRoom().getId())) {

            throw new BusinessException(
                    "Student Enrollment and Teacher Subject Assignment belong to different Class Rooms.");
        }

        // 8. Validate Section
        if (!studentEnrollment.getSection().getId()
                .equals(assignment.getSection().getId())) {

            throw new BusinessException(
                    "Student Enrollment and Teacher Subject Assignment belong to different Sections.");
        }

        // 9. Duplicate Attendance Validation
        if (repository.existsByAttendanceDateAndStudentEnrollmentIdAndTeacherSubjectAssignmentId(
                request.getAttendanceDate(),
                studentEnrollment.getId(),
                assignment.getId())) {

            throw new DuplicateResourceException(
                    "Attendance",
                    "Attendance already marked.");
        }

        // 10. Convert Request to Entity
        Attendance attendance = mapper.toEntity(request);

        // 11. Set Validated Relationships
        attendance.setStudentEnrollment(studentEnrollment);
        attendance.setTeacherSubjectAssignment(assignment);
        attendance.setActive(true);

        // 12. Save Attendance
        Attendance saved = repository.save(attendance);

        log.info("Attendance Created : {}", saved.getId());

        return mapper.toResponse(saved);
    }



    @Override
    public AttendanceResponse update(
            Long id,
            AttendanceUpdateRequest request) {

        log.info("Updating Attendance : {}", id);

        // 1. Get logged-in user's organization
        // Super Admin can access all organizations; Admin is tenant-scoped.
        Attendance attendance = getAttendanceForCurrentUser(id);

        // 3. Get existing enrollment and assignment
        StudentEnrollment studentEnrollment =
                attendance.getStudentEnrollment();

        TeacherSubjectAssignment assignment =
                attendance.getTeacherSubjectAssignment();

        // 4. Update Student Enrollment
        if (request.getStudentEnrollmentId() != null) {

            studentEnrollment = isSuperAdmin()
                    ? studentEnrollmentRepository.findById(request.getStudentEnrollmentId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Student Enrollment", request.getStudentEnrollmentId()))
                    : studentEnrollmentRepository.findByIdAndOrganizationId(
                            request.getStudentEnrollmentId(), requireOrganizationId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Student Enrollment", request.getStudentEnrollmentId()));
        }

        // 5. Update Teacher Subject Assignment
        if (request.getTeacherSubjectAssignmentId() != null) {

            assignment = isSuperAdmin()
                    ? teacherSubjectAssignmentRepository.findById(
                            request.getTeacherSubjectAssignmentId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Teacher Subject Assignment",
                            request.getTeacherSubjectAssignmentId()))
                    : teacherSubjectAssignmentRepository.findByIdAndOrganizationId(
                            request.getTeacherSubjectAssignmentId(), requireOrganizationId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Teacher Subject Assignment",
                            request.getTeacherSubjectAssignmentId()));
        }

        // 6. Validate organization for both updated relationships
        validateOrganization(
                studentEnrollment,
                assignment
        );

        // 7. Resolve attendance date
        LocalDate attendanceDate =
                request.getAttendanceDate() != null
                        ? request.getAttendanceDate()
                        : attendance.getAttendanceDate();

        // 8. Duplicate validation
        if (repository
                .existsByAttendanceDateAndStudentEnrollmentIdAndTeacherSubjectAssignmentIdAndIdNot(
                        attendanceDate,
                        studentEnrollment.getId(),
                        assignment.getId(),
                        id)) {

            throw new DuplicateResourceException(
                    "Attendance",
                    "Attendance already marked.");
        }

        // 9. Common business validation
        validateEnrollmentAndAssignment(
                studentEnrollment,
                assignment
        );

        // 10. Partial update
        mapper.updateEntity(request, attendance);

        attendance.setStudentEnrollment(studentEnrollment);
        attendance.setTeacherSubjectAssignment(assignment);

        // 11. Save
        Attendance updated = repository.save(attendance);

        log.info("Attendance Updated : {}", updated.getId());

        return mapper.toResponse(updated);
    }


    private void validateEnrollmentAndAssignment(
            StudentEnrollment enrollment,
            TeacherSubjectAssignment assignment) {

        if (!Boolean.TRUE.equals(enrollment.getActive())) {

            throw new BusinessException(
                    "Student Enrollment is inactive.");
        }

        if (!Boolean.TRUE.equals(assignment.getActive())) {

            throw new BusinessException(
                    "Teacher Subject Assignment is inactive.");
        }

        if (!enrollment.getAcademicSession().getId()
                .equals(assignment.getAcademicSession().getId())) {

            throw new BusinessException(
                    "Student Enrollment and Teacher Subject Assignment belong to different Academic Sessions.");
        }

        if (!enrollment.getClassRoom().getId()
                .equals(assignment.getClassRoom().getId())) {

            throw new BusinessException(
                    "Student Enrollment and Teacher Subject Assignment belong to different Class Rooms.");
        }

        if (!enrollment.getSection().getId()
                .equals(assignment.getSection().getId())) {

            throw new BusinessException(
                    "Student Enrollment and Teacher Subject Assignment belong to different Sections.");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public AttendanceResponse getById(Long id) {

        Attendance attendance = getAttendanceForCurrentUser(id);

        return mapper.toResponse(attendance);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAll() {

        List<Attendance> attendances;

        if (isSuperAdmin()) {
            attendances = repository.findAll();
        } else {
            attendances = repository.findAllByOrganizationId(
                    requireOrganizationId()
            );
        }

        return mapper.toResponseList(attendances);
    }


    @Override
    @Transactional(readOnly = true)
    public Page<AttendanceResponse> getAll(
            int page,
            int size,
            String sortBy,
            String direction) {

        Sort sort = direction.equalsIgnoreCase("DESC")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Attendance> attendances;

        if (isSuperAdmin()) {
            attendances = repository.findAll(pageable);
        } else {
            attendances = repository.findAllByOrganizationId(
                    requireOrganizationId(),
                    pageable
            );
        }

        return attendances.map(mapper::toResponse);
    }


    @Override
    @Transactional(readOnly = true)
    public Page<AttendanceResponse> search(
            AttendanceSearchRequest request) {

        log.info("Searching Attendance");
        Specification<Attendance> specification =
                tenantSpecification()
                        .and(AttendanceSpecification.hasKeyword(request.getKeyword()))
                        .and(AttendanceSpecification.hasStudentEnrollment(request.getStudentEnrollmentId()))
                        .and(AttendanceSpecification.hasTeacherSubjectAssignment(request.getTeacherSubjectAssignmentId()))
                        .and(AttendanceSpecification.hasStudent(request.getStudentId()))
                        .and(AttendanceSpecification.hasTeacher(request.getTeacherId()))
                        .and(AttendanceSpecification.hasSubject(request.getSubjectId()))
                        .and(AttendanceSpecification.hasAcademicSession(request.getAcademicSessionId()))
                        .and(AttendanceSpecification.hasClassRoom(request.getClassRoomId()))
                        .and(AttendanceSpecification.hasSection(request.getSectionId()))
                        .and(AttendanceSpecification.hasStatus(request.getStatus()))
                        .and(AttendanceSpecification.hasAttendanceDate(request.getAttendanceDate()))
                        .and(AttendanceSpecification.betweenDates(
                                request.getFromDate(),
                                request.getToDate()))
                        .and(AttendanceSpecification.isActive(request.getActive()));

        Sort sort = request.getDirection().equalsIgnoreCase("DESC")
                ? Sort.by(request.getSortBy()).descending()
                : Sort.by(request.getSortBy()).ascending();

        Pageable pageable = PageRequest.of(
                request.getPage(),
                request.getSize(),
                sort);

        return repository.findAll(specification, pageable)
                .map(mapper::toResponse);
    }

    @Override
    public AttendanceResponse activate(Long id) {

        Attendance attendance = getAttendanceForCurrentUser(id);

        attendance.setActive(true);

        return mapper.toResponse(repository.save(attendance));
    }

    @Override
    public AttendanceResponse deactivate(Long id) {

        Attendance attendance = getAttendanceForCurrentUser(id);

        attendance.setActive(false);

        return mapper.toResponse(repository.save(attendance));
    }

    @Override
    public void delete(Long id) {

        Attendance attendance = getAttendanceForCurrentUser(id);

        attendance.setActive(false);

        repository.save(attendance);
    }


    @Override
    public List<AttendanceResponse> markBulkAttendance(
            BulkAttendanceRequest request) {

        log.info(
                "Marking bulk attendance. Assignment={} Date={} Students={}",
                request.getTeacherSubjectAssignmentId(),
                request.getAttendanceDate(),
                request.getStudents().size());

        // 1. Fetch Teacher Subject Assignment
        TeacherSubjectAssignment assignment =
                teacherSubjectAssignmentRepository
                        .findById(request.getTeacherSubjectAssignmentId())
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Teacher Subject Assignment",
                                        request.getTeacherSubjectAssignmentId()));

        // 2. Validate assignment belongs to current organization
        if (!isSuperAdmin()) {
            Long organizationId = requireOrganizationId();

            if (!organizationId.equals(
                    assignment.getAcademicSession().getOrganization().getId())) {
                throw new ResourceNotFoundException(
                        "Teacher Subject Assignment", assignment.getId());
            }
        }

        // 3. Validate assignment active status
        if (!Boolean.TRUE.equals(assignment.getActive())) {
            throw new BusinessException(
                    "Teacher Subject Assignment is inactive.");
        }

        // 4. Validate duplicate student IDs in request
        validateDuplicateStudentEnrollments(request);

        List<Attendance> attendances = new ArrayList<>();

        // 5. Process each student
        for (BulkAttendanceStudentRequest studentRequest
                : request.getStudents()) {

            StudentEnrollment enrollment =
                    (isSuperAdmin()
                            ? studentEnrollmentRepository.findById(
                            studentRequest.getStudentEnrollmentId())
                            : studentEnrollmentRepository.findByIdAndOrganizationId(
                            studentRequest.getStudentEnrollmentId(),
                            requireOrganizationId()))
                            .orElseThrow(() -> new ResourceNotFoundException(
                                    "Student Enrollment",
                                    studentRequest.getStudentEnrollmentId()));

            // 6. Validate student and assignment organization
            validateOrganization(
                    enrollment,
                    assignment);

            // 7. Validate enrollment and assignment
            validateEnrollmentAndAssignment(
                    enrollment,
                    assignment);

            // 8. Duplicate attendance validation
            boolean alreadyMarked =
                    repository
                            .existsByAttendanceDateAndStudentEnrollmentIdAndTeacherSubjectAssignmentId(
                                    request.getAttendanceDate(),
                                    enrollment.getId(),
                                    assignment.getId());

            if (alreadyMarked) {
                throw new DuplicateResourceException(
                        "Attendance",
                        "Attendance already marked for Student Enrollment ID: "
                                + enrollment.getId());
            }

            // 9. Build attendance entity
            Attendance attendance = Attendance.builder()
                    .attendanceDate(request.getAttendanceDate())
                    .studentEnrollment(enrollment)
                    .teacherSubjectAssignment(assignment)
                    .status(studentRequest.getStatus())
                    .remarks(studentRequest.getRemarks())
                    .active(true)
                    .build();

            attendances.add(attendance);
        }

        // 10. Save all attendance records
        List<Attendance> savedAttendances =
                repository.saveAll(attendances);

        log.info(
                "Bulk attendance successfully created. Count={}",
                savedAttendances.size());

        return mapper.toResponseList(savedAttendances);
    }


    private void validateDuplicateStudentEnrollments(
            BulkAttendanceRequest request) {

        Set<Long> studentEnrollmentIds = new HashSet<>();

        for (BulkAttendanceStudentRequest student
                : request.getStudents()) {

            if (!studentEnrollmentIds.add(
                    student.getStudentEnrollmentId())) {

                throw new BusinessException(
                        "Duplicate Student Enrollment ID found in request: "
                                + student.getStudentEnrollmentId());
            }
        }
    }


    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getDailyAttendance(
            LocalDate attendanceDate,
            Long classRoomId,
            Long sectionId) {

        log.info(
                "Fetching daily attendance. Date={}, ClassRoom={}, Section={}",
                attendanceDate,
                classRoomId,
                sectionId);

        Specification<Attendance> specification = tenantSpecification()
                .and((root, query, cb) -> cb.equal(
                        root.get("attendanceDate"), attendanceDate))
                .and((root, query, cb) -> cb.equal(
                        root.get("studentEnrollment").get("classRoom").get("id"),
                        classRoomId))
                .and((root, query, cb) -> cb.equal(
                        root.get("studentEnrollment").get("section").get("id"),
                        sectionId))
                .and((root, query, cb) -> cb.isTrue(root.get("active")));

        List<Attendance> attendances = repository.findAll(specification);

        return mapper.toResponseList(attendances);
    }



    @Override
    @Transactional(readOnly = true)
    public MonthlyAttendanceSummaryResponse getMonthlyAttendanceSummary(
            Long studentEnrollmentId,
            int year,
            int month) {

        log.info(
                "Fetching monthly attendance summary. StudentEnrollment={}, Year={}, Month={}",
                studentEnrollmentId,
                year,
                month
        );

        // 1. Get logged-in user's organization
        StudentEnrollment enrollment =
                (isSuperAdmin()
                        ? studentEnrollmentRepository.findById(studentEnrollmentId)
                        : studentEnrollmentRepository.findByIdAndOrganizationId(
                        studentEnrollmentId, requireOrganizationId()))
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Student Enrollment", studentEnrollmentId));

        // 4. Calculate month date range
        YearMonth yearMonth = YearMonth.of(year, month);

        LocalDate fromDate = yearMonth.atDay(1);
        LocalDate toDate = yearMonth.atEndOfMonth();

        Specification<Attendance> monthlySpecification = tenantSpecification()
                .and((root, query, cb) -> cb.equal(
                        root.get("studentEnrollment").get("id"), studentEnrollmentId))
                .and((root, query, cb) -> cb.between(
                        root.get("attendanceDate"), fromDate, toDate))
                .and((root, query, cb) -> cb.isTrue(root.get("active")));

        List<Attendance> attendances = repository.findAll(monthlySpecification);

        // 6. Calculate attendance statistics
        long totalDays = attendances.size();

        long presentDays = countByStatus(
                attendances,
                AttendanceStatus.PRESENT
        );

        long absentDays = countByStatus(
                attendances,
                AttendanceStatus.ABSENT
        );

        long lateDays = countByStatus(
                attendances,
                AttendanceStatus.LATE
        );

        long halfDays = countByStatus(
                attendances,
                AttendanceStatus.HALF_DAY
        );

        long leaveDays = countByStatus(
                attendances,
                AttendanceStatus.LEAVE
        );

        // 7. Calculate attendance percentage
        double attendancePercentage =
                calculateAttendancePercentage(
                        totalDays,
                        presentDays,
                        lateDays,
                        halfDays
                );

        // 8. Build response
        return MonthlyAttendanceSummaryResponse.builder()
                .studentEnrollmentId(enrollment.getId())
                .year(year)
                .month(month)
                .totalDays(totalDays)
                .presentDays(presentDays)
                .absentDays(absentDays)
                .lateDays(lateDays)
                .halfDays(halfDays)
                .leaveDays(leaveDays)
                .attendancePercentage(attendancePercentage)
                .build();
    }


    private long countByStatus(
            List<Attendance> attendances,
            AttendanceStatus status) {

        return attendances.stream()
                .filter(attendance ->
                        attendance.getStatus() == status)
                .count();
    }

    private double calculateAttendancePercentage(
            long totalDays,
            long presentDays,
            long lateDays,
            long halfDays) {

        if (totalDays == 0) {
            return 0.0;
        }
        double attendedDays =
                presentDays
                        + lateDays
                        + (halfDays * 0.5);

        return Math.round(
                (attendedDays * 100.0 / totalDays) * 100.0
        ) / 100.0;
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getTeacherAttendance(
            Long teacherId,
            LocalDate fromDate,
            LocalDate toDate) {

        log.info(
                "Fetching attendance for Teacher={} from={} to={}",
                teacherId,
                fromDate,
                toDate);

        validateDateRange(fromDate, toDate);

        Specification<Attendance> specification = tenantSpecification()
                .and(AttendanceSpecification.hasTeacher(teacherId))
                .and((root, query, cb) -> cb.between(
                        root.get("attendanceDate"), fromDate, toDate))
                .and((root, query, cb) -> cb.isTrue(root.get("active")));

        return mapper.toResponseList(repository.findAll(specification));
    }
    private void validateDateRange(
            LocalDate fromDate,
            LocalDate toDate) {

        if (fromDate == null || toDate == null) {
            throw new BusinessException(
                    "From date and To date are required.");
        }

        if (fromDate.isAfter(toDate)) {
            throw new BusinessException(
                    "From date cannot be after To date.");
        }
    }

    private void validateOrganization(
            StudentEnrollment enrollment,
            TeacherSubjectAssignment assignment) {

        Long enrollmentOrganizationId = enrollment.getAcademicSession()
                .getOrganization().getId();

        Long assignmentOrganizationId = assignment.getAcademicSession()
                .getOrganization().getId();

        if (!enrollmentOrganizationId.equals(assignmentOrganizationId)) {
            throw new BusinessException(
                    "Student Enrollment and Teacher Assignment belong to different organizations.");
        }

        if (!isSuperAdmin()
                && !enrollmentOrganizationId.equals(requireOrganizationId())) {
            throw new ResourceNotFoundException("Attendance resources", enrollment.getId());
        }
    }

    private Long requireOrganizationId() {
        Long organizationId = currentUserService.getOrganizationId();
        if (organizationId == null) {
            throw new BusinessException(
                    "Organization is not assigned to the logged-in user.");
        }
        return organizationId;
    }

    /**
     * Applies tenant isolation to Attendance queries.
     * Super Admin sees all valid records; regular Admin sees only their tenant.
     */
    private Specification<Attendance> tenantSpecification() {
        Specification<Attendance> sameOrganization = (root, query, cb) ->
                cb.equal(
                        root.get("studentEnrollment").get("academicSession")
                                .get("organization").get("id"),
                        root.get("teacherSubjectAssignment").get("academicSession")
                                .get("organization").get("id"));

        if (isSuperAdmin()) {
            return sameOrganization;
        }

        Long organizationId = requireOrganizationId();

        return sameOrganization.and((root, query, cb) -> cb.and(
                cb.equal(
                        root.get("studentEnrollment").get("academicSession")
                                .get("organization").get("id"),
                        organizationId),
                cb.equal(
                        root.get("teacherSubjectAssignment").get("academicSession")
                                .get("organization").get("id"),
                        organizationId)
        ));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getTeacherAttendance(Long teacherId) {

        log.info("Fetching attendance for teacher: {}", teacherId);

        Specification<Attendance> specification = tenantSpecification()
                .and(AttendanceSpecification.hasTeacher(teacherId))
                .and((root, query, cb) -> cb.isTrue(root.get("active")));

        return mapper.toResponseList(repository.findAll(specification));
    }
    private boolean isSuperAdmin() {
        return currentUserService.hasRole("ROLE_SUPER_ADMIN");
    }

    private Attendance getAttendanceForCurrentUser(Long id) {

        if (isSuperAdmin()) {
            return repository.findById(id)
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Attendance", id));
        }

        Long organizationId = currentUserService.getOrganizationId();

        if (organizationId == null) {
            throw new ResourceNotFoundException("Attendance", id);
        }

        return repository.findByIdAndOrganizationId(id, organizationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Attendance", id));
    }
}