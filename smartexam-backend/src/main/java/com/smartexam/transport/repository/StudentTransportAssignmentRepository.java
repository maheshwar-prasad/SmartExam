package com.smartexam.transport.repository;

import com.smartexam.transport.entity.StudentTransportAssignment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudentTransportAssignmentRepository extends JpaRepository<StudentTransportAssignment, Long> {
    List<StudentTransportAssignment> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    java.util.Optional<StudentTransportAssignment> findByIdAndOrganization_Id(Long id, Long organizationId);
}
