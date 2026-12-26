package com.smartexam.academiccalendar.repository;

import com.smartexam.academiccalendar.entity.AcademicCalendar;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AcademicCalendarRepository
        extends JpaRepository<AcademicCalendar, Long> {

    // Organization-scoped lookup
    Optional<AcademicCalendar> findByIdAndOrganization_Id(
            Long id,
            Long organizationId
    );

    List<AcademicCalendar> findByOrganization_IdOrderByStartDateAsc(
            Long organizationId
    );

    List<AcademicCalendar> findByOrganization_IdAndActiveTrueOrderByStartDateAsc(
            Long organizationId
    );

    // Session and organization must both match
    List<AcademicCalendar>
    findByAcademicSession_IdAndOrganization_IdOrderByStartDateAsc(
            Long academicSessionId,
            Long organizationId
    );

    List<AcademicCalendar>
    findByOrganization_IdAndStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByStartDateAsc(
            Long organizationId,
            LocalDate endDate,
            LocalDate startDate
    );

    List<AcademicCalendar>
    findByOrganization_IdAndEventTypeOrderByStartDateAsc(
            Long organizationId,
            String eventType
    );
}