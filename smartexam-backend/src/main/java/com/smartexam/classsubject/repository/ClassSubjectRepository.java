package com.smartexam.classsubject.repository;

import com.smartexam.classsubject.entity.ClassSubject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface ClassSubjectRepository
        extends JpaRepository<ClassSubject, Long>,
        JpaSpecificationExecutor<ClassSubject> {

    boolean existsByOrganizationIdAndAcademicSessionIdAndClassRoomIdAndSubjectId(
            Long organizationId,
            Long academicSessionId,
            Long classRoomId,
            Long subjectId
    );

    boolean existsByOrganizationIdAndAcademicSessionIdAndClassRoomIdAndSubjectIdAndIdNot(
            Long organizationId,
            Long academicSessionId,
            Long classRoomId,
            Long subjectId,
            Long id
    );

    Optional<ClassSubject> findByIdAndOrganizationId(Long id, Long organizationId);

    List<ClassSubject> findAllByOrganizationIdOrderByIdAsc(Long organizationId);

    Page<ClassSubject> findAllByOrganizationId(Long organizationId, Pageable pageable);
}
