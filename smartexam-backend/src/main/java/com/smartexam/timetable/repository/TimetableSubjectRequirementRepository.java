
package com.smartexam.timetable.repository;

import com.smartexam.timetable.entity.TimetableSubjectRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TimetableSubjectRequirementRepository
        extends JpaRepository<TimetableSubjectRequirement, Long> {

    @Query("""
        SELECT r
        FROM TimetableSubjectRequirement r
        WHERE r.timetableConfiguration.id = :configurationId
          AND r.timetableConfiguration.organization.id = :organizationId
        ORDER BY r.id
        """)
    List<TimetableSubjectRequirement> findAllByConfigurationAndOrganization(
            @Param("configurationId") Long configurationId,
            @Param("organizationId") Long organizationId
    );

    @Query("""
        SELECT r
        FROM TimetableSubjectRequirement r
        WHERE r.id = :id
          AND r.timetableConfiguration.organization.id = :organizationId
        """)
    Optional<TimetableSubjectRequirement> findByIdAndOrganizationId(
            @Param("id") Long id,
            @Param("organizationId") Long organizationId
    );

    void deleteAllByTimetableConfigurationId(Long configurationId);
}
