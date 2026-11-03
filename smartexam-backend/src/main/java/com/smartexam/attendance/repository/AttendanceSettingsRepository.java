
package com.smartexam.attendance.repository;

import com.smartexam.attendance.entity.AttendanceSettings;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AttendanceSettingsRepository
        extends JpaRepository<AttendanceSettings, Long> {

    Optional<AttendanceSettings> findByOrganizationIdAndActiveTrue(
            Long organizationId
    );

    boolean existsByOrganizationIdAndActiveTrue(
            Long organizationId
    );
}
