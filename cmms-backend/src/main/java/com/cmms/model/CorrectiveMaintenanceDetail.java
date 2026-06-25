package com.cmms.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "corrective_maintenance_details")
public class CorrectiveMaintenanceDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "work_order_id", nullable = false)
    private WorkOrder workOrder;

    @Column(name = "breakdown_date", nullable = false)
    private LocalDateTime breakdownDate;

    @Column(name = "downtime_hours")
    private BigDecimal downtimeHours;

    @Column(name = "root_cause", columnDefinition = "TEXT")
    private String rootCause;

    @Column(name = "failure_classification")
    private String failureClassification;

    @Column(name = "repair_tracking_details", columnDefinition = "TEXT")
    private String repairTrackingDetails;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public WorkOrder getWorkOrder() { return workOrder; }
    public void setWorkOrder(WorkOrder workOrder) { this.workOrder = workOrder; }

    public LocalDateTime getBreakdownDate() { return breakdownDate; }
    public void setBreakdownDate(LocalDateTime breakdownDate) { this.breakdownDate = breakdownDate; }

    public BigDecimal getDowntimeHours() { return downtimeHours; }
    public void setDowntimeHours(BigDecimal downtimeHours) { this.downtimeHours = downtimeHours; }

    public String getRootCause() { return rootCause; }
    public void setRootCause(String rootCause) { this.rootCause = rootCause; }

    public String getFailureClassification() { return failureClassification; }
    public void setFailureClassification(String failureClassification) { this.failureClassification = failureClassification; }

    public String getRepairTrackingDetails() { return repairTrackingDetails; }
    public void setRepairTrackingDetails(String repairTrackingDetails) { this.repairTrackingDetails = repairTrackingDetails; }
}
