
package com.smartexam.timetable.repository;

import com.smartexam.timetable.entity.TimetableBreak;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimetableBreakRepository
        extends JpaRepository<TimetableBreak, Long> {

    List<TimetableBreak> findAllByTimetableConfigurationIdOrderByDisplayOrderAsc(
            Long configurationId
    );

    void deleteAllByTimetableConfigurationId(Long configurationId);
}
