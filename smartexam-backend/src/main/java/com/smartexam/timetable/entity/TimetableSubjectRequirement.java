
package com.smartexam.timetable.entity;

import com.smartexam.common.entity.BaseEntity;
import com.smartexam.teacherSubjectAssignment.entity.TeacherSubjectAssignment;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

@Entity
@Table(
        name = "timetable_subject_requirements",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_timetable_subject_requirement",
                        columnNames = {
                                "timetable_configuration_id",
                                "teacher_subject_assignment_id"
                        }
                )
        },
        indexes = {
                @Index(
                        name = "idx_timetable_requirement_assignment",
                        columnList = "teacher_subject_assignment_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
public class TimetableSubjectRequirement extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "timetable_configuration_id",
            nullable = false
    )
    private TimetableConfiguration timetableConfiguration;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "teacher_subject_assignment_id",
            nullable = false
    )
    private TeacherSubjectAssignment teacherSubjectAssignment;

    @Column(name = "periods_per_week", nullable = false)
    private Integer periodsPerWeek;
}
