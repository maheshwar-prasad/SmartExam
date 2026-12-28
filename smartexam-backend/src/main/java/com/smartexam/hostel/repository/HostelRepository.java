package com.smartexam.hostel.repository;

import com.smartexam.hostel.entity.Hostel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HostelRepository extends JpaRepository<Hostel, Long> {
    List<Hostel> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    Optional<Hostel> findByIdAndOrganization_Id(Long id, Long organizationId);
}
