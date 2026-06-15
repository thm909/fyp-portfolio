package com.example.portfolio.service;

import com.example.portfolio.entity.PortfolioVersion;
import com.example.portfolio.repository.PortfolioVersionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PortfolioVersionService {

    @Autowired
    private PortfolioVersionRepository repo;

    public void saveVersion(Long portfolioId, String snapshot, String title) {

        PortfolioVersion v = new PortfolioVersion();
        v.setPortfolioId(portfolioId);
        v.setSnapshot(snapshot);
        v.setTitle(title);
        v.setCreatedAt(LocalDateTime.now());

        repo.save(v);
    }

    public List<PortfolioVersion> getHistory(Long portfolioId) {
        return repo.findByPortfolioIdOrderByCreatedAtDesc(portfolioId);
    }
}