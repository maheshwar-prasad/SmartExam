package com.smartexam.fees.structure.repository;

import com.smartexam.fees.structure.entity.FeeStructure;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface FeeStructureRepository extends JpaRepository<FeeStructure, Long> {

    Page<FeeStructure> findAllByOrganizationId(Long organizationId, Pageable pageable);

    Optional<FeeStructure> findByIdAndOrganizationId(Long id, Long organizationId);

    @Query("""
        select (count(fs) > 0)
        from FeeStructure fs
        where fs.organization.id = :orgId
          and fs.academicSession.id = :sessionId
          and fs.feeCategory.id = :categoryId
          and fs.classRoom.id = :classRoomId
          and ((:sectionId is null and fs.section is null)
               or fs.section.id = :sectionId)
          and fs.active = true
          and (:excludeId is null or fs.id <> :excludeId)
        """)
    boolean existsActiveDuplicate(
        @Param("orgId") Long organizationId,
        @Param("sessionId") Long academicSessionId,
        @Param("categoryId") Long feeCategoryId,
        @Param("classRoomId") Long classRoomId,
        @Param("sectionId") Long sectionId,
        @Param("excludeId") Long excludeId
    );
}
