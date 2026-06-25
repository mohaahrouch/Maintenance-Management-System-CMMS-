package com.cmms.controller;

import com.cmms.model.*;
import com.cmms.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/technicians")
public class TechnicianController {

    private final UserRepository userRepository;
    private final TechnicianDetailsRepository technicianDetailsRepository;

    public TechnicianController(UserRepository userRepository, TechnicianDetailsRepository technicianDetailsRepository) {
        this.userRepository = userRepository;
        this.technicianDetailsRepository = technicianDetailsRepository;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllTechnicians(@RequestParam Long organizationId) {
        List<User> techs = userRepository.findAllTechnicians();
        List<Map<String, Object>> response = new ArrayList<>();

        for (User u : techs) {
            if (u.getOrganization() != null && u.getOrganization().getId().equals(organizationId)) {
                Map<String, Object> map = new HashMap<>();
                map.put("userId", u.getId());
                map.put("username", u.getUsername());
                map.put("email", u.getEmail());
                map.put("fullName", u.getFullName());
                map.put("phone", u.getPhone());
                map.put("status", u.getStatus());

                // Find details
                Optional<TechnicianDetails> details = technicianDetailsRepository.findByUserId(u.getId());
                if (details.isPresent()) {
                    TechnicianDetails d = details.get();
                    map.put("employeeNumber", d.getEmployeeNumber());
                    map.put("skills", d.getSkills());
                    map.put("certifications", d.getCertifications());
                    map.put("availabilityStatus", d.getAvailabilityStatus());
                } else {
                    map.put("employeeNumber", "N/A");
                    map.put("skills", "");
                    map.put("certifications", "");
                    map.put("availabilityStatus", "AVAILABLE");
                }
                response.add(map);
            }
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}")
    public ResponseEntity<?> updateTechnicianDetails(@PathVariable Long userId, @RequestBody Map<String, String> body) {
        User u = userRepository.findById(userId).orElseThrow();
        TechnicianDetails details = technicianDetailsRepository.findByUserId(userId)
                .orElseGet(() -> {
                    TechnicianDetails d = new TechnicianDetails();
                    d.setUser(u);
                    d.setEmployeeNumber("EMP-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase());
                    return d;
                });

        if (body.containsKey("skills")) {
            details.setSkills(body.get("skills"));
        }
        if (body.containsKey("certifications")) {
            details.setCertifications(body.get("certifications"));
        }
        if (body.containsKey("availabilityStatus")) {
            details.setAvailabilityStatus(body.get("availabilityStatus"));
        }

        TechnicianDetails saved = technicianDetailsRepository.save(details);
        return ResponseEntity.ok(saved);
    }
}
