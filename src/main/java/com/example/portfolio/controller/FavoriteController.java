package com.example.portfolio.controller;

import com.example.portfolio.entity.Favorite;
import com.example.portfolio.service.FavoriteService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/favorites")
@CrossOrigin(origins = "http://localhost:4200")
public class FavoriteController {

    private final FavoriteService service;

    public FavoriteController(FavoriteService service) {
        this.service = service;
    }

    @GetMapping("/user/{userId}")
    public List<Favorite> getByUser(@PathVariable Long userId) {
        return service.getByUser(userId);
    }

    @GetMapping("/portfolio/{portfolioId}")
    public List<Favorite> getByPortfolio(@PathVariable Long portfolioId) {
        return service.getByPortfolio(portfolioId);
    }

    @PostMapping
    public Favorite create(@RequestBody Favorite favorite) {
        return service.create(favorite);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}