package com.example.portfolio.controller;

import com.example.portfolio.entity.Portfolio;
import com.example.portfolio.entity.PortfolioVersion;
import com.example.portfolio.service.PortfolioService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/portfolios")
@CrossOrigin(origins = "http://localhost:4200")
public class PortfolioController {

    private final PortfolioService service;

    public PortfolioController(PortfolioService service) {
        this.service = service;
    }

    // ================= GET BY USER =================
    @GetMapping("/user/{userId}")
    public List<Portfolio> getByUser(@PathVariable Long userId) {
        return service.getByUser(userId);
    }

    // ================= GET BY ID =================
    @GetMapping("/{id}")
    public Portfolio getById(@PathVariable Long id) {
        return service.getById(id);
    }

    // ================= CREATE =================
    @PostMapping
    public Portfolio create(
            @RequestBody Portfolio p,
            @RequestParam Long userId
    ) {
        return service.create(p, userId);
    }

    // ================= UPDATE =================
    @PutMapping("/{id}")
    public Portfolio update(@PathVariable Long id, @RequestBody Portfolio p) {
        return service.update(id, p);
    }

    // ================= CREATE FROM TEMPLATE =================
    @PostMapping("/create-from-template/{templateId}")
    public Portfolio createFromTemplate(
            @PathVariable Long templateId,
            @RequestParam Long userId
    ) {
        return service.createFromTemplate(templateId, userId);
    }

    // ================= DELETE =================
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}