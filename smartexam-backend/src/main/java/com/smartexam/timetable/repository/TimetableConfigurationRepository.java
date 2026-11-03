
package com.smartexam.timetable.repository;

import com.smartexam.timetable.entity.TimetableConfiguration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TimetableConfigurationRepository
        extends JpaRepository<TimetableConfiguration, Long> {

    @Query("""
        SELECT tc
        FROM TimetableConfiguration tc
        WHERE tc.id = :id
          AND tc.organization.id = :organizationId
        """)
    Optional<TimetableConfiguration> findByIdAndOrganizationId(
            @Param("id") Long id,
            @Param("organizationId") Long organizationId
    );

    @Query("""
        SELECT tc
        FROM TimetableConfiguration tc
        WHERE tc.academicSession.id = :sessionId
          AND tc.organization.id = :organizationId
        """)
    Optional<TimetableConfiguration> findBySessionAndOrganizationId(
            @Param("sessionId") Long sessionId,
            @Param("organizationId") Long organizationId
    );

    boolean existsByAcademicSessionIdAndOrganizationId(
            Long sessionId,
            Long organizationId
    );
}
