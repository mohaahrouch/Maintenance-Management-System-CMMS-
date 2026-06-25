package com.cmms.service;

import com.cmms.model.*;
import com.cmms.repository.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class PMGeneratorService {

    private final PreventiveMaintenanceScheduleRepository pmRepository;
    private final WorkOrderRepository workOrderRepository;
    private final WorkOrderActivityLogRepository activityLogRepository;

    public PMGeneratorService(PreventiveMaintenanceScheduleRepository pmRepository,
                              WorkOrderRepository workOrderRepository,
                              WorkOrderActivityLogRepository activityLogRepository) {
        this.pmRepository = pmRepository;
        this.workOrderRepository = workOrderRepository;
        this.activityLogRepository = activityLogRepository;
    }

    // Runs once every hour to process due schedules
    @Scheduled(fixedRate = 3600000)
    @Transactional
    public void generateDueWorkOrders() {
        LocalDateTime now = LocalDateTime.now();
        List<PreventiveMaintenanceSchedule> dueSchedules = pmRepository.findActiveAndDueSchedules(now);

        for (PreventiveMaintenanceSchedule pms : dueSchedules) {
            triggerSchedule(pms, now);
        }
    }

    @Transactional
    public WorkOrder triggerSchedule(PreventiveMaintenanceSchedule pms, LocalDateTime triggerTime) {
        // Generate Work Order
        WorkOrder wo = new WorkOrder();
        wo.setWorkOrderNumber("WO-PM-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
        wo.setAsset(pms.getAsset());
        wo.setPriority(pms.getPriority());
        wo.setDescription("PREVENTIVE MAINTENANCE: " + pms.getName() + "\n\nDescription: " + pms.getDescription() + "\n\nChecklist:\n" + formatChecklist(pms.getChecklist()));
        wo.setStatus("NEW");
        wo.setDueDate(triggerTime.plusDays(3)); // Default due date in 3 days
        wo.setEstimatedHours(BigDecimal.valueOf(2.0)); // Mock 2 hours
        wo.setTotalCost(BigDecimal.ZERO);
        wo.setOrganization(pms.getOrganization());

        WorkOrder savedWO = workOrderRepository.save(wo);

        // Log work order activity
        WorkOrderActivityLog log = new WorkOrderActivityLog();
        log.setWorkOrder(savedWO);
        log.setActionDescription("Auto-generated from Preventive Maintenance Schedule ID: " + pms.getId());
        activityLogRepository.save(log);

        // Update schedule dates
        pms.setLastRunDate(triggerTime);
        pms.setNextDueDate(calculateNextDueDate(triggerTime, pms.getRecurrenceType(), pms.getRecurrenceInterval()));
        pmRepository.save(pms);

        return savedWO;
    }

    private String formatChecklist(String jsonChecklist) {
        // Simple formatter converting JSON string array to bulleted points
        if (jsonChecklist == null || jsonChecklist.isBlank()) {
            return "- General safety check";
        }
        try {
            // Remove brackets and quotes
            String clean = jsonChecklist.replace("[", "").replace("]", "").replace("\"", "");
            String[] items = clean.split(",");
            StringBuilder sb = new StringBuilder();
            for (String item : items) {
                sb.append("- ").append(item.trim()).append("\n");
            }
            return sb.toString();
        } catch (Exception ex) {
            return jsonChecklist;
        }
    }

    private LocalDateTime calculateNextDueDate(LocalDateTime current, String type, int interval) {
        if (interval <= 0) interval = 1;
        return switch (type.toUpperCase()) {
            case "DAILY" -> current.plusDays(interval);
            case "WEEKLY" -> current.plusWeeks(interval);
            case "MONTHLY" -> current.plusMonths(interval);
            case "QUARTERLY" -> current.plusMonths(interval * 3L);
            case "YEARLY" -> current.plusYears(interval);
            default -> current.plusMonths(1); // default Monthly
        };
    }
}
