package com.smartexam.hostel.repository;

import com.smartexam.hostel.entity.HostelAttendance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HostelAttendanceRepository extends JpaRepository<HostelAttendance, Long> {
    List<HostelAttendance> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    Optional<HostelAttendance> findByIdAndOrganization_Id(Long id, Long organizationId);
}
