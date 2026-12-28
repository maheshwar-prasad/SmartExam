package com.smartexam.fees.collection.repository;

import com.smartexam.fees.dues.entity.FeeDueStatus;
import com.smartexam.fees.dues.entity.StudentFeeDue;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface StudentFeeDueCollectionRepository extends JpaRepository<StudentFeeDue, Long> {
    List<StudentFeeDue> findAllByOrganizationIdAndStatusInOrderByDueDateAscIdAsc(
            Long organizationId, Collection<FeeDueStatus> statuses);

    List<StudentFeeDue> findAllByOrganizationIdAndIdInOrderByDueDateAscIdAsc(
            Long organizationId, Collection<Long> ids);
}
