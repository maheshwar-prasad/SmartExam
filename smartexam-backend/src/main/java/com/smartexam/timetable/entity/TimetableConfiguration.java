
package com.smartexam.timetable.entity;

import com.smartexam.academic.entity.AcademicSession;
import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalTime;

@Entity
@Table(
        name = "timetable_configurations",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_timetable_config_org_session",
                        columnNames = {"organization_id", "academic_session_id"}
                )
        },
        indexes = {
                @Index(name = "idx_timetable_config_org",
                        columnList = "organization_id"),
                @Index(name = "idx_timetable_config_session",
                        columnList = "academic_session_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
public class TimetableConfiguration extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "academic_session_id", nullable = false)
    private AcademicSession academicSession;

    @Column(name = "school_start_time", nullable = false)
    private LocalTime schoolStartTime;

    @Column(name = "school_end_time", nullable = false)
    private LocalTime schoolEndTime;

    @Column(name = "period_duration_minutes", nullable = false)
    @Builder.Default
    private Integer periodDurationMinutes = 40;

    @Column(name = "max_periods_per_day", nullable = false)
    @Builder.Default
    private Integer maxPeriodsPerDay = 8;

    @Column(name = "working_days", nullable = false, length = 100)
    private String workingDays;

    @Column(nullable = false)
    @Builder.Default
    private Boolean active = true;
}
