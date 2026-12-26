package com.smartexam.attendance.repository;

import com.smartexam.attendance.entity.Attendance;
import com.smartexam.common.enums.AttendanceStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends
        JpaRepository<Attendance, Long>,
        JpaSpecificationExecutor<Attendance> {

    /**
     * Duplicate Attendance Validation
     */
    boolean existsByAttendanceDateAndStudentEnrollmentIdAndTeacherSubjectAssignmentId(
            LocalDate attendanceDate,
            Long studentEnrollmentId,
            Long teacherSubjectAssignmentId);

    /**
     * Duplicate Attendance Validation (Update)
     */
    boolean existsByAttendanceDateAndStudentEnrollmentIdAndTeacherSubjectAssignmentIdAndIdNot(
            LocalDate attendanceDate,
            Long studentEnrollmentId,
            Long teacherSubjectAssignmentId,
            Long id);

    /**
     * Active Attendance
     */
    Optional<Attendance> findByIdAndActiveTrue(
            Long id);

    /**
     * Student Attendance
     */
    List<Attendance> findByStudentEnrollmentIdAndActiveTrue(
            Long studentEnrollmentId);

    /**
     * Teacher Attendance
     */
    List<Attendance> findByTeacherSubjectAssignmentIdAndActiveTrue(
            Long teacherSubjectAssignmentId);

    /**
     * Attendance By Date
     */
    List<Attendance> findByAttendanceDateAndActiveTrue(
            LocalDate attendanceDate);

    /**
     * Attendance By Status
     */
    List<Attendance> findByStatusAndActiveTrue(
            com.smartexam.common.enums.AttendanceStatus status);

    /**
     * Student Attendance Between Dates
     */
    List<Attendance> findByStudentEnrollmentIdAndAttendanceDateBetweenAndActiveTrue(
            Long studentEnrollmentId,
            LocalDate fromDate,
            LocalDate toDate);

    /**
     * Attendance Between Dates
     */
    List<Attendance> findByAttendanceDateBetweenAndActiveTrue(
            LocalDate fromDate,
            LocalDate toDate);

    List<Attendance> findByAttendanceDateAndStudentEnrollmentClassRoomIdAndStudentEnrollmentSectionIdAndActiveTrue(
            LocalDate attendanceDate,
            Long classRoomId,
            Long sectionId);

    List<Attendance> findByTeacherSubjectAssignmentTeacherIdAndActiveTrue(
            Long teacherId);

    List<Attendance>
    findByTeacherSubjectAssignmentTeacherIdAndAttendanceDateBetweenAndActiveTrue(
            Long teacherId,
            LocalDate fromDate,
            LocalDate toDate);

    long countByActiveTrue();

    long countByActiveTrueAndStatus(
            AttendanceStatus status);

    @Query("""
    SELECT a
    FROM Attendance a
    WHERE a.id = :id
      AND a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
""")
    Optional<Attendance> findByIdAndOrganizationId(
            @Param("id") Long id,
            @Param("organizationId") Long organizationId
    );

    @Query("""
    SELECT a
    FROM Attendance a
    WHERE a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
""")
    List<Attendance> findAllByOrganizationId(
            @Param("organizationId") Long organizationId
    );

    @Query("""
    SELECT a
    FROM Attendance a
    WHERE a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
""")
    Page<Attendance> findAllByOrganizationId(
            @Param("organizationId") Long organizationId,
            Pageable pageable
    );


    @Query("""
    SELECT a
    FROM Attendance a
    WHERE a.attendanceDate = :attendanceDate
      AND a.studentEnrollment.classRoom.id = :classRoomId
      AND a.studentEnrollment.section.id = :sectionId
      AND a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
      AND a.active = true
""")
    List<Attendance> findDailyAttendanceByOrganization(
            @Param("attendanceDate") LocalDate attendanceDate,
            @Param("classRoomId") Long classRoomId,
            @Param("sectionId") Long sectionId,
            @Param("organizationId") Long organizationId
    );

    @Query("""
    SELECT a
    FROM Attendance a
    WHERE a.studentEnrollment.id = :studentEnrollmentId
      AND a.attendanceDate BETWEEN :fromDate AND :toDate
      AND a.active = true
      AND a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
""")
    List<Attendance> findMonthlyAttendanceByOrganization(
            @Param("studentEnrollmentId") Long studentEnrollmentId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            @Param("organizationId") Long organizationId
    );

    @Query("""
    SELECT a
    FROM Attendance a
    WHERE a.teacherSubjectAssignment.teacher.id = :teacherId
      AND a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
      AND a.active = true
""")
    List<Attendance> findTeacherAttendanceByOrganization(
            @Param("teacherId") Long teacherId,
            @Param("organizationId") Long organizationId
    );

    @Query("""
    SELECT a
    FROM Attendance a
    WHERE a.teacherSubjectAssignment.teacher.id = :teacherId
      AND a.attendanceDate BETWEEN :fromDate AND :toDate
      AND a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
      AND a.active = true
""")
    List<Attendance> findTeacherAttendanceByOrganizationAndDateRange(
            @Param("teacherId") Long teacherId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate,
            @Param("organizationId") Long organizationId
    );


    @Query("""
    SELECT COUNT(a) > 0
    FROM Attendance a
    WHERE a.attendanceDate = :attendanceDate
      AND a.studentEnrollment.id = :studentEnrollmentId
      AND a.teacherSubjectAssignment.id = :assignmentId
      AND a.active = true
      AND a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
""")
    boolean existsDuplicateAttendanceByOrganization(
            @Param("attendanceDate") LocalDate attendanceDate,
            @Param("studentEnrollmentId") Long studentEnrollmentId,
            @Param("assignmentId") Long assignmentId,
            @Param("organizationId") Long organizationId
    );

    @Query("""
    SELECT COUNT(a)
    FROM Attendance a
    WHERE a.active = true
      AND a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId
""")
    long countActiveByOrganization(
            @Param("organizationId") Long organizationId
    );

    @Query("""
    SELECT COUNT(a)
    FROM Attendance a
    WHERE a.active = true
      AND a.status = :status
      AND a.studentEnrollment.academicSession.organization.id = :organizationId
      AND a.teacherSubjectAssignment.academicSession.organization.id = :organizationId""")
    long countActiveByStatusAndOrganization(
            @Param("status") AttendanceStatus status,
            @Param("organizationId") Long organizationId
    );

    // Find attendance by ID for Super Admin
    @Query("""
    SELECT a
    FROM Attendance a
    WHERE a.id = :id
    """)
    Optional<Attendance> findAttendanceById(
            @Param("id") Long id
    );


}