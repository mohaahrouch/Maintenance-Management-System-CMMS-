package com.cmms.repository;

import com.cmms.model.WorkOrderActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkOrderActivityLogRepository extends JpaRepository<WorkOrderActivityLog, Long> {

    @Query("SELECT l FROM WorkOrderActivityLog l WHERE l.workOrder.id = :workOrderId ORDER BY l.createdAt DESC")
    List<WorkOrderActivityLog> findByWorkOrderId(Long workOrderId);
}
