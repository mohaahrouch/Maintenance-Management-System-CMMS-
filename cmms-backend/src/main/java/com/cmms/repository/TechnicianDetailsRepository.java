package com.cmms.repository;

import com.cmms.model.TechnicianDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TechnicianDetailsRepository extends JpaRepository<TechnicianDetails, Long> {

    @Query("SELECT td FROM TechnicianDetails td WHERE td.user.id = :userId")
    Optional<TechnicianDetails> findByUserId(Long userId);

    @Query("SELECT td FROM TechnicianDetails td WHERE td.employeeNumber = :employeeNumber")
    Optional<TechnicianDetails> findByEmployeeNumber(String employeeNumber);
}
