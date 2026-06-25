package com.cmms.repository;

import com.cmms.model.WorkOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface WorkOrderRepository extends JpaRepository<WorkOrder, Long> {

    @Query("SELECT wo FROM WorkOrder wo WHERE wo.workOrderNumber = :woNumber AND wo.deleted = false")
    Optional<WorkOrder> findByWorkOrderNumber(String woNumber);

    @Query("SELECT wo FROM WorkOrder wo WHERE wo.organization.id = :orgId AND wo.deleted = false")
    List<WorkOrder> findByOrganizationId(Long orgId);

    @Query("SELECT wo FROM WorkOrder wo WHERE wo.technician.id = :techId AND wo.deleted = false")
    List<WorkOrder> findByTechnicianId(Long techId);

    @Query("SELECT wo FROM WorkOrder wo WHERE wo.requester.id = :requesterId AND wo.deleted = false")
    List<WorkOrder> findByRequesterId(Long requesterId);

    @Query("SELECT wo FROM WorkOrder wo WHERE wo.organization.id = :orgId AND wo.status = :status AND wo.deleted = false")
    List<WorkOrder> findByOrganizationIdAndStatus(Long orgId, String status);

    @Query("SELECT wo FROM WorkOrder wo WHERE wo.organization.id = :orgId AND wo.dueDate < :now AND wo.status NOT IN ('COMPLETED', 'CLOSED', 'CANCELLED') AND wo.deleted = false")
    List<WorkOrder> findOverdueWorkOrders(Long orgId, LocalDateTime now);

    @Query("SELECT COUNT(wo) FROM WorkOrder wo WHERE wo.organization.id = :orgId AND wo.deleted = false")
    long countAllByOrganization(Long orgId);

    @Query("SELECT COUNT(wo) FROM WorkOrder wo WHERE wo.organization.id = :orgId AND wo.status NOT IN ('COMPLETED', 'CLOSED', 'CANCELLED') AND wo.deleted = false")
    long countOpenByOrganization(Long orgId);

    @Query("SELECT COUNT(wo) FROM WorkOrder wo WHERE wo.organization.id = :orgId AND wo.dueDate < :now AND wo.status NOT IN ('COMPLETED', 'CLOSED', 'CANCELLED') AND wo.deleted = false")
    long countOverdueByOrganization(Long orgId, LocalDateTime now);
}
