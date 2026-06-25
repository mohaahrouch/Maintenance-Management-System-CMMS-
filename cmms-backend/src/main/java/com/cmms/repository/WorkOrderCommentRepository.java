package com.cmms.repository;

import com.cmms.model.WorkOrderComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WorkOrderCommentRepository extends JpaRepository<WorkOrderComment, Long> {

    @Query("SELECT c FROM WorkOrderComment c WHERE c.workOrder.id = :workOrderId ORDER BY c.createdAt ASC")
    List<WorkOrderComment> findByWorkOrderId(Long workOrderId);
}
