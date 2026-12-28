package com.smartexam.hostel.repository;

import com.smartexam.hostel.entity.HostelRoom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface HostelRoomRepository extends JpaRepository<HostelRoom, Long> {
    List<HostelRoom> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    Optional<HostelRoom> findByIdAndOrganization_Id(Long id, Long organizationId);
}
