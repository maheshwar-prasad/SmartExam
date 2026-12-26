
package com.smartexam.timetable.repository;

import com.smartexam.common.enums.DayOfWeek;
import com.smartexam.timetable.entity.Timetable;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimetableRepository extends
        JpaRepository<Timetable, Long>,
        JpaSpecificationExecutor<Timetable> {

    // =====================================================
    // ORGANIZATION-SCOPED TIMETABLE LOOKUPS
    // =====================================================

    @Query("""
        SELECT t
        FROM Timetable t
        WHERE t.id = :id
          AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
        """)
    Optional<Timetable> findByIdAndOrganizationId(
            @Param("id") Long id,
            @Param("organizationId") Long organizationId
    );

    @Query("""
        SELECT t
        FROM Timetable t
        WHERE t.active = true
          AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
        """)
    List<Timetable> findAllActiveByOrganizationId(
            @Param("organizationId") Long organizationId
    );

    @Query("""
        SELECT t
        FROM Timetable t
        WHERE t.teacherSubjectAssignment.id = :assignmentId
          AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
          AND t.active = true
        """)
    List<Timetable> findByAssignmentAndOrganizationId(
            @Param("assignmentId") Long assignmentId,
            @Param("organizationId") Long organizationId
    );

    // =====================================================
    // CREATE - TEACHER CONFLICT VALIDATION
    // =====================================================

    @Query("""
        SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END
        FROM Timetable t
        WHERE t.teacherSubjectAssignment.teacher.id = :teacherId
          AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
          AND t.dayOfWeek = :dayOfWeek
          AND t.active = true
          AND t.startTime < :endTime
          AND t.endTime > :startTime
        """)
    boolean existsTeacherTimeConflict(
            @Param("organizationId") Long organizationId,
            @Param("teacherId") Long teacherId,
            @Param("dayOfWeek") DayOfWeek dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    // =====================================================
    // CREATE - CLASS AND SECTION CONFLICT VALIDATION
    // =====================================================

    @Query("""
        SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END
        FROM Timetable t
        WHERE t.teacherSubjectAssignment.classRoom.id = :classRoomId
          AND t.teacherSubjectAssignment.section.id = :sectionId
          AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
          AND t.dayOfWeek = :dayOfWeek
          AND t.active = true
          AND t.startTime < :endTime
          AND t.endTime > :startTime
        """)
    boolean existsClassSectionTimeConflict(
            @Param("organizationId") Long organizationId,
            @Param("classRoomId") Long classRoomId,
            @Param("sectionId") Long sectionId,
            @Param("dayOfWeek") DayOfWeek dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    // =====================================================
    // UPDATE - TEACHER CONFLICT EXCLUDING CURRENT TIMETABLE
    // =====================================================

    @Query("""
        SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END
        FROM Timetable t
        WHERE t.teacherSubjectAssignment.teacher.id = :teacherId
          AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
          AND t.dayOfWeek = :dayOfWeek
          AND t.active = true
          AND t.id <> :timetableId
          AND t.startTime < :endTime
          AND t.endTime > :startTime
        """)
    boolean existsTeacherTimeConflictExcludingId(
            @Param("organizationId") Long organizationId,
            @Param("timetableId") Long timetableId,
            @Param("teacherId") Long teacherId,
            @Param("dayOfWeek") DayOfWeek dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    // =====================================================
    // UPDATE - CLASS AND SECTION CONFLICT EXCLUDING CURRENT
    // =====================================================

    @Query("""
        SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END
        FROM Timetable t
        WHERE t.teacherSubjectAssignment.classRoom.id = :classRoomId
          AND t.teacherSubjectAssignment.section.id = :sectionId
          AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
          AND t.dayOfWeek = :dayOfWeek
          AND t.active = true
          AND t.id <> :timetableId
          AND t.startTime < :endTime
          AND t.endTime > :startTime
        """)
    boolean existsClassSectionTimeConflictExcludingId(
            @Param("organizationId") Long organizationId,
            @Param("timetableId") Long timetableId,
            @Param("classRoomId") Long classRoomId,
            @Param("sectionId") Long sectionId,
            @Param("dayOfWeek") DayOfWeek dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    // =====================================================
    // CREATE - ROOM CONFLICT VALIDATION
    // =====================================================

    @Query("""
    SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END
    FROM Timetable t
    WHERE LOWER(TRIM(t.roomNumber)) = LOWER(TRIM(:roomNumber))
      AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
      AND t.dayOfWeek = :dayOfWeek
      AND t.active = true
      AND t.startTime < :endTime
      AND t.endTime > :startTime
    """)
    boolean existsRoomTimeConflict(
            @Param("organizationId") Long organizationId,
            @Param("roomNumber") String roomNumber,
            @Param("dayOfWeek") DayOfWeek dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );


    // =====================================================
    // UPDATE - ROOM CONFLICT EXCLUDING CURRENT TIMETABLE
    // =====================================================

    @Query("""
    SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END
    FROM Timetable t
    WHERE LOWER(TRIM(t.roomNumber)) = LOWER(TRIM(:roomNumber))
      AND t.teacherSubjectAssignment.academicSession.organization.id = :organizationId
      AND t.dayOfWeek = :dayOfWeek
      AND t.active = true
      AND t.id <> :timetableId
      AND t.startTime < :endTime
      AND t.endTime > :startTime
    """)
    boolean existsRoomTimeConflictExcludingId(
            @Param("organizationId") Long organizationId,
            @Param("timetableId") Long timetableId,
            @Param("roomNumber") String roomNumber,
            @Param("dayOfWeek") DayOfWeek dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

}
