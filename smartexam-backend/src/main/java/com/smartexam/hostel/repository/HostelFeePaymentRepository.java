package com.smartexam.hostel.repository;

import com.smartexam.hostel.entity.HostelFeePayment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HostelFeePaymentRepository extends JpaRepository<HostelFeePayment, Long> {

    List<HostelFeePayment> findAllByHostelFee_IdAndOrganization_IdOrderByPaidOnDescIdDesc(
            Long hostelFeeId,
            Long organizationId
    );
}
