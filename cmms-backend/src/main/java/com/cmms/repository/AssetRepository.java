package com.cmms.repository;

import com.cmms.model.Asset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AssetRepository extends JpaRepository<Asset, Long> {

    @Query("SELECT a FROM Asset a WHERE a.assetNumber = :assetNumber AND a.deleted = false")
    Optional<Asset> findByAssetNumber(String assetNumber);

    @Query("SELECT a FROM Asset a WHERE a.organization.id = :orgId AND a.deleted = false")
    List<Asset> findByOrganizationId(Long orgId);

    @Query("SELECT a FROM Asset a WHERE a.organization.id = :orgId AND a.parent IS NULL AND a.deleted = false")
    List<Asset> findRootAssetsByOrganizationId(Long orgId);

    @Query("SELECT a FROM Asset a WHERE a.parent.id = :parentId AND a.deleted = false")
    List<Asset> findChildrenByParentId(Long parentId);
}
