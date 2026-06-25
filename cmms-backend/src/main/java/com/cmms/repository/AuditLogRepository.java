package com.cmms.repository;

import com.cmms.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    @Query("SELECT al FROM AuditLog al ORDER BY al.createdAt DESC")
    List<AuditLog> findAllOrdered();

    @Query("SELECT al FROM AuditLog al WHERE al.user.organization.id = :orgId ORDER BY al.createdAt DESC")
    List<AuditLog> findByOrganizationId(Long orgId);
}
