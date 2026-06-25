package com.cmms.repository;

import com.cmms.model.MaintenanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {

    @Query("SELECT mr FROM MaintenanceRequest mr WHERE mr.organization.id = :orgId AND mr.deleted = false ORDER BY mr.createdAt DESC")
    List<MaintenanceRequest> findByOrganizationId(Long orgId);

    @Query("SELECT mr FROM MaintenanceRequest mr WHERE mr.requester.id = :requesterId AND mr.deleted = false ORDER BY mr.createdAt DESC")
    List<MaintenanceRequest> findByRequesterId(Long requesterId);
}
