package com.example.portfolio.controller;

import com.example.portfolio.entity.PortfolioVersion;
import com.example.portfolio.service.PortfolioVersionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/versions")
@CrossOrigin(origins = "http://localhost:4200")
public class PortfolioVersionController {

    @Autowired
    private PortfolioVersionService service;

    @PostMapping("/{portfolioId}")
    public void saveVersion(
            @PathVariable Long portfolioId,
            @RequestBody String snapshot) {

        service.saveVersion(portfolioId, snapshot, "auto-save");
    }

    @GetMapping("/{portfolioId}")
    public List<PortfolioVersion> getHistory(@PathVariable Long portfolioId) {
        return service.getHistory(portfolioId);
    }
}