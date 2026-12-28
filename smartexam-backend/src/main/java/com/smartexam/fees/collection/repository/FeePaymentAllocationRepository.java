package com.smartexam.fees.collection.repository;
import com.smartexam.fees.collection.entity.FeePaymentAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface FeePaymentAllocationRepository extends JpaRepository<FeePaymentAllocation, Long> {
    List<FeePaymentAllocation> findAllByDueIdAndActiveTrueOrderByCreatedAtAscIdAsc(Long dueId);
}
