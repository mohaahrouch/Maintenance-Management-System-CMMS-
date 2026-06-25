package com.cmms.repository;

import com.cmms.model.SparePart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SparePartRepository extends JpaRepository<SparePart, Long> {

    @Query("SELECT sp FROM SparePart sp WHERE sp.partNumber = :partNumber AND sp.deleted = false")
    Optional<SparePart> findByPartNumber(String partNumber);

    @Query("SELECT sp FROM SparePart sp WHERE sp.organization.id = :orgId AND sp.deleted = false")
    List<SparePart> findByOrganizationId(Long orgId);

    @Query("SELECT sp FROM SparePart sp WHERE sp.organization.id = :orgId AND sp.quantityInStock < sp.minimumStock AND sp.deleted = false")
    List<SparePart> findLowStockParts(Long orgId);
}
