package com.cmms.repository;

import com.cmms.model.CorrectiveMaintenanceDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CorrectiveMaintenanceDetailRepository extends JpaRepository<CorrectiveMaintenanceDetail, Long> {

    @Query("SELECT cm FROM CorrectiveMaintenanceDetail cm WHERE cm.workOrder.id = :workOrderId")
    Optional<CorrectiveMaintenanceDetail> findByWorkOrderId(Long workOrderId);
}
