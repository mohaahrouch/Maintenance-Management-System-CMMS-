package com.cmms.repository;

import com.cmms.model.WorkOrderPart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkOrderPartRepository extends JpaRepository<WorkOrderPart, Long> {

    @Query("SELECT wp FROM WorkOrderPart wp WHERE wp.workOrder.id = :workOrderId")
    List<WorkOrderPart> findByWorkOrderId(Long workOrderId);
}
