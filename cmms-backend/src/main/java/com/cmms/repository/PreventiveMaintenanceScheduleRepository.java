package com.cmms.repository;

import com.cmms.model.PreventiveMaintenanceSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PreventiveMaintenanceScheduleRepository extends JpaRepository<PreventiveMaintenanceSchedule, Long> {

    @Query("SELECT pms FROM PreventiveMaintenanceSchedule pms WHERE pms.organization.id = :orgId AND pms.deleted = false")
    List<PreventiveMaintenanceSchedule> findByOrganizationId(Long orgId);

    @Query("SELECT pms FROM PreventiveMaintenanceSchedule pms WHERE pms.active = true AND pms.deleted = false AND pms.nextDueDate <= :time")
    List<PreventiveMaintenanceSchedule> findActiveAndDueSchedules(LocalDateTime time);
}
