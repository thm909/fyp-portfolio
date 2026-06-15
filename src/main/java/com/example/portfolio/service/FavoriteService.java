package com.example.portfolio.service;

import com.example.portfolio.entity.Favorite;
import com.example.portfolio.repository.FavoriteRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class FavoriteService {

    private final FavoriteRepository repo;

    public FavoriteService(FavoriteRepository repo) {
        this.repo = repo;
    }

    public List<Favorite> getByUser(Long userId) {
        return repo.findByUserId(userId);
    }

    public List<Favorite> getByPortfolio(Long portfolioId) {
        return repo.findByPortfolioId(portfolioId);
    }

    public Favorite create(Favorite favorite) {
        return repo.save(favorite);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}