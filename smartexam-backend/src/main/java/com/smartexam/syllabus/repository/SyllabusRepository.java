package com.smartexam.syllabus.repository;

import com.smartexam.syllabus.entity.Syllabus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SyllabusRepository extends JpaRepository<Syllabus, Long> {

    Optional<Syllabus> findByIdAndOrganization_Id(Long id, Long organizationId);

    List<Syllabus> findByOrganization_Id(Long organizationId);

    List<Syllabus> findByOrganization_IdAndCurriculum_IdOrderBySequenceNoAsc(
            Long organizationId, Long curriculumId);

    List<Syllabus> findByOrganization_IdAndClassSubject_Id(
            Long organizationId, Long classSubjectId);

    List<Syllabus> findByOrganization_IdAndCurriculum_IdAndActiveTrue(
            Long organizationId, Long curriculumId);

    List<Syllabus> findByOrganization_IdAndCurriculum_IdAndClassSubject_IdOrderBySequenceNoAsc(
            Long organizationId, Long curriculumId, Long classSubjectId);

    boolean existsByOrganization_IdAndCurriculum_IdAndClassSubject_IdAndChapterNameAndTopicName(
            Long organizationId, Long curriculumId, Long classSubjectId,
            String chapterName, String topicName);
}
