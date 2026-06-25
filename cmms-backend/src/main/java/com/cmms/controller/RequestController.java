package com.cmms.controller;

import com.cmms.model.*;
import com.cmms.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/requests")
public class RequestController {

    private final MaintenanceRequestRepository requestRepository;
    private final WorkOrderRepository workOrderRepository;
    private final AssetRepository assetRepository;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final WorkOrderActivityLogRepository activityLogRepository;

    public RequestController(MaintenanceRequestRepository requestRepository, WorkOrderRepository workOrderRepository,
                             AssetRepository assetRepository, UserRepository userRepository,
                             OrganizationRepository organizationRepository, WorkOrderActivityLogRepository activityLogRepository) {
        this.requestRepository = requestRepository;
        this.workOrderRepository = workOrderRepository;
        this.assetRepository = assetRepository;
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @GetMapping
    public ResponseEntity<List<MaintenanceRequest>> getRequests(@RequestParam Long organizationId) {
        return ResponseEntity.ok(requestRepository.findByOrganizationId(organizationId));
    }

    @GetMapping("/requester/{requesterId}")
    public ResponseEntity<List<MaintenanceRequest>> getRequestsByRequester(@PathVariable Long requesterId) {
        return ResponseEntity.ok(requestRepository.findByRequesterId(requesterId));
    }

    @PostMapping
    public ResponseEntity<?> submitRequest(@RequestBody MaintenanceRequest req, @RequestParam Long organizationId, @RequestParam String username) {
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid organization ID"));
        User requester = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Invalid requester username"));

        req.setOrganization(org);
        req.setRequester(requester);
        req.setRequestNumber("REQ-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        req.setStatus("PENDING");

        if (req.getAsset() != null && req.getAsset().getId() != null) {
            Asset asset = assetRepository.findById(req.getAsset().getId()).orElse(null);
            req.setAsset(asset);
        }

        MaintenanceRequest saved = requestRepository.save(req);
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<?> approveRequest(@PathVariable Long id, @RequestParam String username) {
        return requestRepository.findById(id).map(req -> {
            req.setStatus("APPROVED");
            MaintenanceRequest savedReq = requestRepository.save(req);

            User manager = userRepository.findByUsername(username).orElse(null);

            // Generate Work Order from Request details
            WorkOrder wo = new WorkOrder();
            wo.setWorkOrderNumber("WO-COR-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
            wo.setAsset(req.getAsset());
            wo.setPriority(req.getPriority());
            wo.setDescription("CORRECTIVE MAINTENANCE (Approved request " + req.getRequestNumber() + "):\n\n"
                    + req.getTitle() + "\n\nDescription: " + req.getDescription());
            wo.setStatus("NEW");
            wo.setRequester(req.getRequester());
            wo.setDueDate(LocalDateTime.now().plusDays(2)); // default due in 2 days
            wo.setEstimatedHours(BigDecimal.valueOf(2.0));
            wo.setOrganization(req.getOrganization());

            WorkOrder savedWO = workOrderRepository.save(wo);

            // Log activity log
            WorkOrderActivityLog log = new WorkOrderActivityLog();
            log.setWorkOrder(savedWO);
            log.setUser(manager);
            log.setActionDescription("Work Order approved and generated from request: " + req.getRequestNumber());
            activityLogRepository.save(log);

            return ResponseEntity.ok(savedWO);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<?> rejectRequest(@PathVariable Long id) {
        return requestRepository.findById(id).map(req -> {
            req.setStatus("REJECTED");
            MaintenanceRequest saved = requestRepository.save(req);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }
}
