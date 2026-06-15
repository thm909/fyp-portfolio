package com.example.portfolio.controller;

import com.example.portfolio.entity.Portfolio;
import com.example.portfolio.repository.PortfolioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/public")
@CrossOrigin(origins = "*")
public class PublicController {

    @Autowired
    private PortfolioRepository repo;

    @GetMapping("/{id}")
    public Portfolio view(@PathVariable Long id) {
        Portfolio p = repo.findById(id).orElseThrow();

        if (!p.isPublic()) {
            throw new RuntimeException("Private portfolio");
        }

        return p;
    }
}