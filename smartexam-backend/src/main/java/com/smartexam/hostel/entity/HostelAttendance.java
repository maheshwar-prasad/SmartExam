package com.smartexam.hostel.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.organization.entity.Organization;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;


@Entity
@Table(name = "hostel_attendance", uniqueConstraints = @UniqueConstraint(name = "uk_hostel_attendance_student_date", columnNames = {"organization_id", "student_id", "attendance_date"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
public class HostelAttendance extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "allocation_id", nullable = false)
    private HostelAllocation allocation;
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    @Column(name = "attendance_date", nullable = false)
    private java.time.LocalDate attendanceDate;
    @Column(nullable = false, length = 20)
    private String status;
    @Column(name = "marked_at")
    private java.time.LocalDateTime markedAt;
    @Column(name = "marked_by")
    private Long markedBy;
    @Column(length = 500)
    private String remarks;
}
