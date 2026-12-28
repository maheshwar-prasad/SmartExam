package com.smartexam.academicstructure.repository;

import com.smartexam.academicstructure.entity.AcademicStructure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AcademicStructureRepository extends JpaRepository<AcademicStructure, Long> {

    Optional<AcademicStructure> findByIdAndOrganization_Id(Long id, Long organizationId);

    List<AcademicStructure> findByOrganization_Id(Long organizationId);

    List<AcademicStructure> findByOrganization_IdAndAcademicSession_Id(
            Long organizationId, Long academicSessionId);

    List<AcademicStructure> findByOrganization_IdAndClassRoom_Id(
            Long organizationId, Long classRoomId);

    List<AcademicStructure> findByOrganization_IdAndSection_Id(
            Long organizationId, Long sectionId);

    List<AcademicStructure> findByOrganization_IdAndAcademicSession_IdAndClassRoom_Id(
            Long organizationId, Long academicSessionId, Long classRoomId);

    List<AcademicStructure> findByOrganization_IdAndActiveTrue(Long organizationId);

    boolean existsByOrganization_IdAndAcademicSession_IdAndCode(
            Long organizationId, Long academicSessionId, String code);

    boolean existsByOrganization_IdAndAcademicSession_IdAndCodeAndIdNot(
            Long organizationId, Long academicSessionId, String code, Long id);
}
