package com.smartexam.transport.repository;

import com.smartexam.transport.entity.TransportVehicle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransportVehicleRepository extends JpaRepository<TransportVehicle, Long> {
    List<TransportVehicle> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    java.util.Optional<TransportVehicle> findByIdAndOrganization_Id(Long id, Long organizationId);
}
