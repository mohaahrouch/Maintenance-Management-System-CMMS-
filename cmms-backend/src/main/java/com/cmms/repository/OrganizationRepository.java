package com.cmms.repository;

import com.cmms.model.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationRepository extends JpaRepository<Organization, Long> {

    @Query("SELECT o FROM Organization o WHERE o.code = :code AND o.deleted = false")
    Optional<Organization> findByCode(String code);

    @Query("SELECT o FROM Organization o WHERE o.deleted = false")
    List<Organization> findAllActive();
}
