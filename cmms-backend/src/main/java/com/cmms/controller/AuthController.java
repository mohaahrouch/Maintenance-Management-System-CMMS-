package com.cmms.controller;

import com.cmms.dto.AuthResponse;
import com.cmms.dto.LoginRequest;
import com.cmms.dto.RegisterRequest;
import com.cmms.model.Organization;
import com.cmms.model.User;
import com.cmms.repository.OrganizationRepository;
import com.cmms.repository.UserRepository;
import com.cmms.security.JwtTokenProvider;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthController(AuthenticationManager authenticationManager, UserRepository userRepository,
                          OrganizationRepository organizationRepository, PasswordEncoder passwordEncoder,
                          JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsername(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        User user = userRepository.findByUsername(loginRequest.getUsername()).orElseThrow();
        Long orgId = user.getOrganization() != null ? user.getOrganization().getId() : null;

        return ResponseEntity.ok(new AuthResponse(
                jwt,
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                user.getFullName(),
                orgId
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest registerRequest) {
        if (userRepository.findByUsername(registerRequest.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Username is already taken!");
        }

        if (userRepository.findByEmail(registerRequest.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Email Address already in use!");
        }

        User user = new User();
        user.setUsername(registerRequest.getUsername());
        user.setEmail(registerRequest.getEmail());
        user.setFullName(registerRequest.getFullName());
        user.setPhone(registerRequest.getPhone());
        user.setPasswordHash(passwordEncoder.encode(registerRequest.getPassword()));

        // Assign Role
        if (registerRequest.getRole() != null) {
            user.setRole(User.Role.valueOf(registerRequest.getRole().toUpperCase()));
        } else {
            user.setRole(User.Role.REQUESTER);
        }

        // Link Organization by Code
        if (registerRequest.getOrganizationCode() != null && !registerRequest.getOrganizationCode().isBlank()) {
            Optional<Organization> org = organizationRepository.findByCode(registerRequest.getOrganizationCode());
            if (org.isPresent()) {
                user.setOrganization(org.get());
            } else {
                // Auto create new Organization if not found
                Organization newOrg = new Organization();
                newOrg.setName(registerRequest.getOrganizationCode() + " Corp");
                newOrg.setCode(registerRequest.getOrganizationCode().toUpperCase());
                Organization savedOrg = organizationRepository.save(newOrg);
                user.setOrganization(savedOrg);
            }
        }

        userRepository.save(user);
        return ResponseEntity.ok("User registered successfully!");
    }
}
