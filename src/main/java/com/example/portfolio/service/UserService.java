package com.example.portfolio.service;

import com.example.portfolio.entity.User;
import com.example.portfolio.repository.UserRepository;
import jakarta.persistence.Column;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository repo;

    public UserService(UserRepository repo) {
        this.repo = repo;
    }

    public List<User> getAll() {
        return repo.findAll();
    }

    public Optional<User> getById(Long id) {
        return repo.findById(id);
    }

    public User create(User user) {
        return repo.save(user);
    }

    public User update(User user) {
        return repo.save(user);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    @Column(nullable = false)
    private String role; // "USER" or "ADMIN"

}




