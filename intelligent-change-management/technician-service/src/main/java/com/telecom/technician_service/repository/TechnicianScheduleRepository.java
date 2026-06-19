package com.telecom.technician_service.repository;

import com.telecom.technician_service.entity.TechnicianSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface TechnicianScheduleRepository extends JpaRepository<TechnicianSchedule, String> {
    Optional<TechnicianSchedule> findByCrId(String crId);

    @Query(value = """
            SELECT COUNT(*)
            FROM technician_schedules s
            JOIN technician_assignments a ON a.cr_id = s.cr_id
            WHERE a.technician_id = :technicianId
              AND s.status = 'SCHEDULED'
              AND s.scheduled_start < :scheduledEnd
              AND s.scheduled_end > :scheduledStart
            """, nativeQuery = true)
    long countOverlappingSchedules(@Param("technicianId") String technicianId,
                                   @Param("scheduledStart") LocalDateTime scheduledStart,
                                   @Param("scheduledEnd") LocalDateTime scheduledEnd);
}
