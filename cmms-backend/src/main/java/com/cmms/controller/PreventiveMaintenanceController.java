package com.cmms.controller;

import com.cmms.model.*;
import com.cmms.repository.*;
import com.cmms.service.PMGeneratorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/preventive")
public class PreventiveMaintenanceController {

    private final PreventiveMaintenanceScheduleRepository pmRepository;
    private final AssetRepository assetRepository;
    private final OrganizationRepository organizationRepository;
    private final PMGeneratorService pmGeneratorService;

    public PreventiveMaintenanceController(PreventiveMaintenanceScheduleRepository pmRepository,
                                           AssetRepository assetRepository, OrganizationRepository organizationRepository,
                                           PMGeneratorService pmGeneratorService) {
        this.pmRepository = pmRepository;
        this.assetRepository = assetRepository;
        this.organizationRepository = organizationRepository;
        this.pmGeneratorService = pmGeneratorService;
    }

    @GetMapping
    public ResponseEntity<List<PreventiveMaintenanceSchedule>> getSchedules(@RequestParam Long organizationId) {
        return ResponseEntity.ok(pmRepository.findByOrganizationId(organizationId));
    }

    @PostMapping
    public ResponseEntity<?> createSchedule(@RequestBody PreventiveMaintenanceSchedule schedule, @RequestParam Long organizationId) {
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid organization ID"));
        Asset asset = assetRepository.findById(schedule.getAsset().getId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid Asset ID"));

        schedule.setOrganization(org);
        schedule.setAsset(asset);

        // If next due date not provided, set it to tomorrow
        if (schedule.getNextDueDate() == null) {
            schedule.setNextDueDate(LocalDateTime.now().plusDays(1));
        }

        PreventiveMaintenanceSchedule saved = pmRepository.save(schedule);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateSchedule(@PathVariable Long id, @RequestBody PreventiveMaintenanceSchedule details) {
        return pmRepository.findById(id).map(schedule -> {
            schedule.setName(details.getName());
            schedule.setDescription(details.getDescription());
            schedule.setRecurrenceType(details.getRecurrenceType());
            schedule.setRecurrenceInterval(details.getRecurrenceInterval());
            schedule.setNextDueDate(details.getNextDueDate());
            schedule.setChecklist(details.getChecklist());
            schedule.setPriority(details.getPriority());
            schedule.setActive(details.isActive());

            PreventiveMaintenanceSchedule updated = pmRepository.save(schedule);
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSchedule(@PathVariable Long id) {
        return pmRepository.findById(id).map(schedule -> {
            schedule.setDeleted(true);
            pmRepository.save(schedule);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/trigger")
    public ResponseEntity<?> triggerScheduleManually(@PathVariable Long id) {
        return pmRepository.findById(id).map(schedule -> {
            WorkOrder wo = pmGeneratorService.triggerSchedule(schedule, LocalDateTime.now());
            return ResponseEntity.ok(wo);
        }).orElse(ResponseEntity.notFound().build());
    }
}
