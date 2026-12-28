package com.smartexam.transport.repository;

import com.smartexam.transport.entity.TransportFee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransportFeeRepository extends JpaRepository<TransportFee, Long> {
    List<TransportFee> findAllByOrganization_IdOrderByIdDesc(Long organizationId);

    java.util.Optional<TransportFee> findByIdAndOrganization_Id(Long id, Long organizationId);
}
