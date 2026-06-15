package com.example.portfolio.service;

import com.example.portfolio.dto.AuthRequest;
import com.example.portfolio.dto.AuthResponse;
import com.example.portfolio.entity.User;
import com.example.portfolio.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository repo;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository repo) {
        this.repo = repo;
    }

    public AuthResponse register(AuthRequest req) {

        if (req.getEmail() == null || req.getPassword() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Missing fields");
        }

        if (repo.existsByEmail(req.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        }

        User u = new User();
        u.setEmail(req.getEmail());
        u.setPassword(encoder.encode(req.getPassword()));
        u.setRole(req.getRole() != null ? req.getRole() : "STUDENT");

        repo.save(u);

        return new AuthResponse("REGISTER_SUCCESS", u.getRole());
    }

    public AuthResponse login(AuthRequest req) {

        User u = repo.findByEmail(req.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (!encoder.matches(req.getPassword(), u.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong password");
        }

        AuthResponse res = new AuthResponse();
        res.setMessage("LOGIN_SUCCESS");
        res.setRole(u.getRole());
        res.setUser(u);   // ⭐关键
        return res;
    }
}