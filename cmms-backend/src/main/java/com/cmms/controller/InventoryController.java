package com.cmms.controller;

import com.cmms.model.*;
import com.cmms.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final SparePartRepository sparePartRepository;
    private final OrganizationRepository organizationRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public InventoryController(SparePartRepository sparePartRepository, OrganizationRepository organizationRepository,
                             AuditLogRepository auditLogRepository, UserRepository userRepository) {
        this.sparePartRepository = sparePartRepository;
        this.organizationRepository = organizationRepository;
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<SparePart>> getInventory(@RequestParam Long organizationId) {
        return ResponseEntity.ok(sparePartRepository.findByOrganizationId(organizationId));
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<SparePart>> getLowStockAlerts(@RequestParam Long organizationId) {
        return ResponseEntity.ok(sparePartRepository.findLowStockParts(organizationId));
    }

    @PostMapping
    public ResponseEntity<?> createPart(@RequestBody SparePart part, @RequestParam Long organizationId) {
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid organization id"));
        part.setOrganization(org);

        if (part.getPartNumber() == null || part.getPartNumber().isBlank()) {
            part.setPartNumber("PRT-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        }

        SparePart saved = sparePartRepository.save(part);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePart(@PathVariable Long id, @RequestBody SparePart details) {
        return sparePartRepository.findById(id).map(part -> {
            part.setName(details.getName());
            part.setCategory(details.getCategory());
            part.setSupplier(details.getSupplier());
            part.setQuantityInStock(details.getQuantityInStock());
            part.setMinimumStock(details.getMinimumStock());
            part.setUnitCost(details.getUnitCost());
            part.setLocation(details.getLocation());

            SparePart updated = sparePartRepository.save(part);
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePart(@PathVariable Long id) {
        return sparePartRepository.findById(id).map(part -> {
            part.setDeleted(true);
            sparePartRepository.save(part);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/purchase-request")
    public ResponseEntity<?> raisePurchaseRequest(@PathVariable Long id, @RequestParam Integer quantityRequested, @RequestParam String username) {
        return sparePartRepository.findById(id).map(part -> {
            User user = userRepository.findByUsername(username).orElse(null);

            // Log purchase request audit event
            AuditLog audit = new AuditLog();
            audit.setUser(user);
            audit.setAction("PURCHASE_REQUEST");
            audit.setEntityName("SparePart");
            audit.setEntityId(part.getId());
            audit.setDetails("Requisition created for part: " + part.getName() + " (Number: " + part.getPartNumber() + "), Quantity requested: " + quantityRequested + " units.");
            auditLogRepository.save(audit);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("partNumber", part.getPartNumber());
            response.put("quantityRequested", quantityRequested);
            response.put("requisitionStatus", "PENDING_APPROVAL");
            response.put("message", "Purchase request generated and queued for manager review.");
            return ResponseEntity.ok(response);
        }).orElse(ResponseEntity.notFound().build());
    }
}
