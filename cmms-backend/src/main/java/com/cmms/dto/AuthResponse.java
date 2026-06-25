package com.cmms.dto;

public class AuthResponse {
    private String token;
    private String username;
    private String email;
    private String role;
    private String fullName;
    private Long organizationId;

    public AuthResponse(String token, String username, String email, String role, String fullName, Long organizationId) {
        this.token = token;
        this.username = username;
        this.email = email;
        this.role = role;
        this.fullName = fullName;
        this.organizationId = organizationId;
    }

    // Getters and Setters
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public Long getOrganizationId() { return organizationId; }
    public void setOrganizationId(Long organizationId) { this.organizationId = organizationId; }
}
