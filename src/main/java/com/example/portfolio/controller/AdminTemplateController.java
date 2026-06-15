package com.example.portfolio.controller;

import com.example.portfolio.entity.Template;
import com.example.portfolio.service.TemplateService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/templates")
@CrossOrigin
public class AdminTemplateController {

    private final TemplateService service;

    public AdminTemplateController(TemplateService service) {
        this.service = service;
    }

    private boolean isAdmin(String role) {
        return "ADMIN".equals(role);
    }

    @GetMapping
    public List<Template> getAll(@RequestHeader(value = "role", required = false) String role) {
        if (!isAdmin(role)) throw new RuntimeException("Not allowed");
        return service.getAll();
    }

    @PostMapping
    public Template create(
            @RequestBody Template template,
            @RequestHeader(value = "role", required = false) String role
    ) {
        if (!isAdmin(role)) throw new RuntimeException("Not allowed");
        return service.create(template);
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable Long id,
            @RequestHeader(value = "role", required = false) String role
    ) {
        if (!isAdmin(role)) throw new RuntimeException("Not allowed");
        service.delete(id);
    }
}