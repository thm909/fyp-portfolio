package com.example.portfolio.repository;

import com.example.portfolio.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByPortfolioId(Long portfolioId);
}