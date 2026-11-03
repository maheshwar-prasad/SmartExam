
package com.smartexam.timetable.entity;

import com.smartexam.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalTime;

@Entity
@Table(
        name = "timetable_breaks",
        indexes = {
                @Index(
                        name = "idx_timetable_break_configuration",
                        columnList = "timetable_configuration_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@EqualsAndHashCode(callSuper = true)
public class TimetableBreak extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "timetable_configuration_id",
            nullable = false
    )
    private TimetableConfiguration timetableConfiguration;

    @Column(name = "break_name", nullable = false, length = 100)
    private String breakName;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "display_order", nullable = false)
    @Builder.Default
    private Integer displayOrder = 0;
}
