package com.example.portfolio.repository;

import com.example.portfolio.entity.PortfolioVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PortfolioVersionRepository extends JpaRepository<PortfolioVersion, Long> {

    List<PortfolioVersion> findByPortfolioIdOrderByCreatedAtDesc(Long portfolioId);
}