
package com.smartexam.timetable.dto;

import lombok.*;

import java.time.LocalTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TimetableBreakResponse {

    private Long id;

    private String breakName;

    private LocalTime startTime;

    private LocalTime endTime;

    private Integer displayOrder;
}
