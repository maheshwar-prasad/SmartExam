package com.smartexam.staff.document.repository;

import com.smartexam.staff.document.entity.StaffDocument;
import com.smartexam.staff.document.enums.DocumentVerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StaffDocumentRepository
        extends JpaRepository<StaffDocument, Long> {

    List<StaffDocument> findByOrganizationId(
            Long organizationId
    );

    List<StaffDocument> findByOrganizationIdAndActiveTrue(
            Long organizationId
    );

    List<StaffDocument> findByTeacherIdAndOrganizationId(
            Long teacherId,
            Long organizationId
    );

    List<StaffDocument> findByTeacherIdAndOrganizationIdAndActiveTrue(
            Long teacherId,
            Long organizationId
    );

    org.springframework.data.domain.Page<StaffDocument> findByOrganizationId(
            Long organizationId,
            org.springframework.data.domain.Pageable pageable
    );

    List<StaffDocument> findByTeacherIdAndOrganizationIdAndVerificationStatus(
            Long teacherId,
            Long organizationId,
            DocumentVerificationStatus verificationStatus
    );

    List<StaffDocument> findByOrganizationIdAndVerificationStatus(
            Long organizationId,
            DocumentVerificationStatus verificationStatus
    );

    Optional<StaffDocument> findByIdAndOrganizationId(
            Long id,
            Long organizationId
    );

    boolean existsByOrganizationIdAndTeacherIdAndDocumentTypeIdAndDocumentNumber(
            Long organizationId,
            Long teacherId,
            Long documentTypeId,
            String documentNumber
    );

    boolean existsByOrganizationIdAndTeacherIdAndDocumentTypeIdAndDocumentNumberAndIdNot(
            Long organizationId,
            Long teacherId,
            Long documentTypeId,
            String documentNumber,
            Long id
    );
}