package com.example.portfolio.service;

import com.example.portfolio.entity.Comment;
import com.example.portfolio.repository.CommentRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class CommentService {

    private final CommentRepository repo;

    public CommentService(CommentRepository repo) {
        this.repo = repo;
    }

    public List<Comment> getByPortfolio(Long portfolioId) {
        return repo.findByPortfolioId(portfolioId);
    }

    public Optional<Comment> getById(Long id) {
        return repo.findById(id);
    }

    public Comment create(Comment comment) {
        return repo.save(comment);
    }

    public Comment update(Comment comment) {
        return repo.save(comment);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}