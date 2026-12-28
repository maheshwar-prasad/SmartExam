package com.smartexam.teacherSubjectAssignment.repository;

import com.smartexam.teacherSubjectAssignment.entity.TeacherSubjectAssignment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TeacherSubjectAssignmentRepository extends
        JpaRepository<TeacherSubjectAssignment, Long>,
        JpaSpecificationExecutor<TeacherSubjectAssignment> {

    boolean existsByTeacherIdAndSubjectIdAndClassRoomIdAndSectionIdAndAcademicSessionId(
            Long teacherId,
            Long subjectId,
            Long classRoomId,
            Long sectionId,
            Long academicSessionId);

    boolean existsByTeacherIdAndSubjectIdAndClassRoomIdAndSectionIdAndAcademicSessionIdAndIdNot(
            Long teacherId,
            Long subjectId,
            Long classRoomId,
            Long sectionId,
            Long academicSessionId,
            Long id);

    boolean existsByTeacherIdAndSubjectIdAndClassRoomIdAndSectionIdAndAcademicSessionIdAndAcademicSessionOrganizationId(
            Long teacherId,
            Long subjectId,
            Long classRoomId,
            Long sectionId,
            Long academicSessionId,
            Long organizationId);

    boolean existsByTeacherIdAndSubjectIdAndClassRoomIdAndSectionIdAndAcademicSessionIdAndAcademicSessionOrganizationIdAndIdNot(
            Long teacherId,
            Long subjectId,
            Long classRoomId,
            Long sectionId,
            Long academicSessionId,
            Long organizationId,
            Long id);

    boolean existsByClassRoomIdAndSectionIdAndAcademicSessionIdAndClassTeacherTrue(
            Long classRoomId,
            Long sectionId,
            Long academicSessionId);

    boolean existsByClassRoomIdAndSectionIdAndAcademicSessionIdAndClassTeacherTrueAndIdNot(
            Long classRoomId,
            Long sectionId,
            Long academicSessionId,
            Long id);

    boolean existsByClassRoomIdAndSectionIdAndAcademicSessionIdAndClassTeacherTrueAndAcademicSessionOrganizationId(
            Long classRoomId,
            Long sectionId,
            Long academicSessionId,
            Long organizationId);

    boolean existsByClassRoomIdAndSectionIdAndAcademicSessionIdAndClassTeacherTrueAndAcademicSessionOrganizationIdAndIdNot(
            Long classRoomId,
            Long sectionId,
            Long academicSessionId,
            Long organizationId,
            Long id);

    Optional<TeacherSubjectAssignment> findByIdAndActiveTrue(Long id);

    @Query("""
            SELECT tsa
            FROM TeacherSubjectAssignment tsa
            WHERE tsa.id = :id
              AND tsa.academicSession.organization.id = :organizationId
            """)
    Optional<TeacherSubjectAssignment> findByIdAndOrganizationId(
            @Param("id") Long id,
            @Param("organizationId") Long organizationId);

    List<TeacherSubjectAssignment> findAllByAcademicSessionOrganizationId(
            Long organizationId);

    Page<TeacherSubjectAssignment> findAllByAcademicSessionOrganizationId(
            Long organizationId,
            Pageable pageable);
}
