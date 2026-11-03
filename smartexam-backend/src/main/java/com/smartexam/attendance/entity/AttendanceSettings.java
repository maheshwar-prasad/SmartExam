
package com.smartexam.attendance.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalTime;
import java.util.List;

@Entity
@Table(
        name = "attendance_settings",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_attendance_settings_organization",
                        columnNames = "organization_id"
                )
        }
)
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class AttendanceSettings extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "organization_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_attendance_settings_organization"
            )
    )
    private Organization organization;

    @Builder.Default
    @Column(name = "student_attendance_enabled", nullable = false)
    private Boolean studentAttendanceEnabled = true;

    @Builder.Default
    @Column(name = "staff_attendance_enabled", nullable = false)
    private Boolean staffAttendanceEnabled = true;

    @Builder.Default
    @Column(name = "allow_future_attendance", nullable = false)
    private Boolean allowFutureAttendance = false;

    @Builder.Default
    @Column(name = "allow_attendance_editing", nullable = false)
    private Boolean allowAttendanceEditing = true;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "working_days", columnDefinition = "json", nullable = false)
    private List<String> workingDays;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "weekly_holidays", columnDefinition = "json", nullable = false)
    private List<String> weeklyHolidays;

    @Builder.Default
    @Column(name = "late_after", nullable = false)
    private LocalTime lateAfter = LocalTime.of(9, 15);

    @Builder.Default
    @Column(name = "half_day_after", nullable = false)
    private LocalTime halfDayAfter = LocalTime.NOON;

    @Builder.Default
    @Column(name = "notify_on_absence", nullable = false)
    private Boolean notifyOnAbsence = true;

    @Builder.Default
    @Column(name = "notify_on_late", nullable = false)
    private Boolean notifyOnLate = true;
}
