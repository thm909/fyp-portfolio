package com.example.portfolio.dto;

import com.example.portfolio.entity.User;

public class AuthResponse {

    private String message;
    private String role;
    private User user;

    public AuthResponse() {}

    public AuthResponse(String message, String role) {
        this.message = message;
        this.role = role;
    }

    public String getMessage() { return message; }
    public String getRole() { return role; }
    public User getUser() { return user; }

    public void setMessage(String message) { this.message = message; }
    public void setRole(String role) { this.role = role; }
    public void setUser(User user) { this.user = user; }
}