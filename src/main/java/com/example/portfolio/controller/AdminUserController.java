package com.example.portfolio.controller;

import com.example.portfolio.entity.User;
import com.example.portfolio.service.UserService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@CrossOrigin
public class AdminUserController {

    private final UserService service;

    public AdminUserController(UserService service) {
        this.service = service;
    }

    // ⭐ simple admin check
    private boolean isAdmin(String role) {
        return "ADMIN".equals(role);
    }

    @GetMapping
    public List<User> getAll(@RequestHeader(value = "role", required = false) String role) {
        if (!isAdmin(role)) {
            throw new RuntimeException("Not allowed");
        }
        return service.getAll();
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable Long id,
            @RequestHeader(value = "role", required = false) String role
    ) {
        if (!isAdmin(role)) {
            throw new RuntimeException("Not allowed");
        }
        service.delete(id);
    }
}