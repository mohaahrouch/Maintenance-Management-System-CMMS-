package com.cmms.controller;

import com.cmms.model.*;
import com.cmms.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/work-orders")
public class WorkOrderController {

    private final WorkOrderRepository workOrderRepository;
    private final AssetRepository assetRepository;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final WorkOrderCommentRepository commentRepository;
    private final WorkOrderActivityLogRepository activityLogRepository;
    private final SparePartRepository sparePartRepository;
    private final WorkOrderPartRepository workOrderPartRepository;

    public WorkOrderController(WorkOrderRepository workOrderRepository, AssetRepository assetRepository,
                               UserRepository userRepository, OrganizationRepository organizationRepository,
                               WorkOrderCommentRepository commentRepository, WorkOrderActivityLogRepository activityLogRepository,
                               SparePartRepository sparePartRepository, WorkOrderPartRepository workOrderPartRepository) {
        this.workOrderRepository = workOrderRepository;
        this.assetRepository = assetRepository;
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.commentRepository = commentRepository;
        this.activityLogRepository = activityLogRepository;
        this.sparePartRepository = sparePartRepository;
        this.workOrderPartRepository = workOrderPartRepository;
    }

    @GetMapping
    public ResponseEntity<List<WorkOrder>> getAllWorkOrders(@RequestParam Long organizationId) {
        return ResponseEntity.ok(workOrderRepository.findByOrganizationId(organizationId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<WorkOrder> getWorkOrderById(@PathVariable Long id) {
        return workOrderRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createWorkOrder(@RequestBody WorkOrder workOrder, @RequestParam Long organizationId) {
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid organization ID"));
        workOrder.setOrganization(org);

        Asset asset = assetRepository.findById(workOrder.getAsset().getId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid Asset ID"));
        workOrder.setAsset(asset);

        // Auto generate WO number
        workOrder.setWorkOrderNumber("WO-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());

        WorkOrder saved = workOrderRepository.save(workOrder);

        // Create log entry
        logActivity(saved, "Work Order created with status: " + saved.getStatus());

        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateWorkOrder(@PathVariable Long id, @RequestBody WorkOrder details) {
        return workOrderRepository.findById(id).map(workOrder -> {
            workOrder.setPriority(details.getPriority());
            workOrder.setDescription(details.getDescription());
            workOrder.setDueDate(details.getDueDate());
            workOrder.setEstimatedHours(details.getEstimatedHours());
            workOrder.setActualHours(details.getActualHours());

            if (details.getTechnician() != null) {
                User tech = userRepository.findById(details.getTechnician().getId()).orElseThrow();
                workOrder.setTechnician(tech);
            } else {
                workOrder.setTechnician(null);
            }

            WorkOrder updated = workOrderRepository.save(workOrder);
            logActivity(updated, "Work Order details updated.");
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam String status, @RequestParam String username) {
        return workOrderRepository.findById(id).map(workOrder -> {
            String oldStatus = workOrder.getStatus();
            workOrder.setStatus(status.toUpperCase());
            WorkOrder saved = workOrderRepository.save(savedWO(workOrder));

            // Log activity
            User user = userRepository.findByUsername(username).orElse(null);
            logActivity(saved, "Status transitioned from " + oldStatus + " to " + saved.getStatus(), user);

            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    private WorkOrder savedWO(WorkOrder wo) {
        // If status completed/closed, transition asset back to OPERATIONAL if it was in maintenance
        if ("COMPLETED".equals(wo.getStatus()) || "CLOSED".equals(wo.getStatus())) {
            Asset asset = wo.getAsset();
            if ("UNDER_MAINTENANCE".equals(asset.getStatus())) {
                asset.setStatus("OPERATIONAL");
                assetRepository.save(asset);
            }
        } else if ("IN_PROGRESS".equals(wo.getStatus())) {
            Asset asset = wo.getAsset();
            if ("OPERATIONAL".equals(asset.getStatus())) {
                asset.setStatus("UNDER_MAINTENANCE");
                assetRepository.save(asset);
            }
        }
        return wo;
    }

    @PatchMapping("/{id}/assign")
    public ResponseEntity<?> assignTechnician(@PathVariable Long id, @RequestParam Long technicianId, @RequestParam String username) {
        return workOrderRepository.findById(id).map(workOrder -> {
            User tech = userRepository.findById(technicianId)
                    .orElseThrow(() -> new IllegalArgumentException("Invalid technician ID"));
            workOrder.setTechnician(tech);
            if ("NEW".equals(workOrder.getStatus())) {
                workOrder.setStatus("ASSIGNED");
            }
            WorkOrder saved = workOrderRepository.save(workOrder);

            User triggerUser = userRepository.findByUsername(username).orElse(null);
            logActivity(saved, "Assigned to technician: " + tech.getFullName(), triggerUser);

            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    // Comment Endpoints
    @GetMapping("/{id}/comments")
    public ResponseEntity<List<WorkOrderComment>> getComments(@PathVariable Long id) {
        return ResponseEntity.ok(commentRepository.findByWorkOrderId(id));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<?> addComment(@PathVariable Long id, @RequestBody WorkOrderComment commentBody, @RequestParam String username) {
        WorkOrder wo = workOrderRepository.findById(id).orElseThrow();
        User user = userRepository.findByUsername(username).orElseThrow();

        WorkOrderComment comment = new WorkOrderComment();
        comment.setWorkOrder(wo);
        comment.setUser(user);
        comment.setComment(commentBody.getComment());

        WorkOrderComment saved = commentRepository.save(comment);
        return ResponseEntity.ok(saved);
    }

    // Activity Log Endpoints
    @GetMapping("/{id}/activities")
    public ResponseEntity<List<WorkOrderActivityLog>> getActivities(@PathVariable Long id) {
        return ResponseEntity.ok(activityLogRepository.findByWorkOrderId(id));
    }

    // Spare Parts Consumption Endpoint
    @PostMapping("/{id}/parts")
    public ResponseEntity<?> consumePart(@PathVariable Long id, @RequestParam Long partId, @RequestParam Integer quantityUsed, @RequestParam String username) {
        WorkOrder wo = workOrderRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Work Order not found"));
        SparePart part = sparePartRepository.findById(partId)
                .orElseThrow(() -> new NoSuchElementException("Spare Part not found"));

        if (part.getQuantityInStock() < quantityUsed) {
            return ResponseEntity.badRequest().body("Error: Insufficient stock available! Requested: " + quantityUsed + ", In Stock: " + part.getQuantityInStock());
        }

        // Deduct Inventory Stock
        part.setQuantityInStock(part.getQuantityInStock() - quantityUsed);
        sparePartRepository.save(part);

        // Record Consumption
        WorkOrderPart woPart = new WorkOrderPart();
        woPart.setWorkOrder(wo);
        woPart.setPart(part);
        woPart.setQuantityUsed(quantityUsed);
        woPart.setUnitCost(part.getUnitCost());
        workOrderPartRepository.save(woPart);

        // Calculate Cost Addition
        BigDecimal addition = part.getUnitCost().multiply(BigDecimal.valueOf(quantityUsed));
        wo.setTotalCost(wo.getTotalCost() == null ? addition : wo.getTotalCost().add(addition));
        workOrderRepository.save(wo);

        User user = userRepository.findByUsername(username).orElse(null);
        logActivity(wo, "Consumed spare part: " + part.getName() + " x" + quantityUsed + " (Added cost: " + addition + ")", user);

        return ResponseEntity.ok(woPart);
    }

    // Helper logger methods
    private void logActivity(WorkOrder wo, String desc) {
        logActivity(wo, desc, null);
    }

    private void logActivity(WorkOrder wo, String desc, User user) {
        WorkOrderActivityLog log = new WorkOrderActivityLog();
        log.setWorkOrder(wo);
        log.setUser(user);
        log.setActionDescription(desc);
        activityLogRepository.save(log);
    }
}
