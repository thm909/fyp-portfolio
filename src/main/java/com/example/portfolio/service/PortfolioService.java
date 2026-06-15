package com.example.portfolio.service;

import com.example.portfolio.entity.Portfolio;
import com.example.portfolio.entity.Template;
import com.example.portfolio.entity.User;
import com.example.portfolio.repository.PortfolioRepository;
import com.example.portfolio.repository.TemplateRepository;
import com.example.portfolio.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PortfolioService {

    private final PortfolioRepository repo;
    private final TemplateRepository templateRepo;
    private final UserRepository userRepo;

    public PortfolioService(
            PortfolioRepository repo,
            TemplateRepository templateRepo,
            UserRepository userRepo
    ) {
        this.repo = repo;
        this.templateRepo = templateRepo;
        this.userRepo = userRepo;
    }

    // ================= GET BY USER =================

    public List<Portfolio> getByUser(Long userId) {
        return repo.findByUserId(userId);
    }

    // ================= GET BY ID =================

    public Portfolio getById(Long id) {

        return repo.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Portfolio not found"));
    }

    // ================= CREATE =================

    public Portfolio create(Portfolio p, Long userId) {

        User user = userRepo.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        p.setUserId(user.getId());

        if (p.getViews() == null) {
            p.setViews(0);
        }

        p.setLikes(0);

        return repo.save(p);
    }

    // ================= UPDATE =================

    public Portfolio update(Long id, Portfolio p) {

        Portfolio existing = repo.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Portfolio not found"));

        existing.setTitle(p.getTitle());
        existing.setDesignData(p.getDesignData());
        existing.setThumbnail(p.getThumbnail());
        existing.setContent(p.getContent());

        return repo.save(existing);
    }

    // ================= CREATE FROM TEMPLATE =================

    public Portfolio createFromTemplate(
            Long templateId,
            Long userId
    ) {

        Template template = templateRepo.findById(templateId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Template not found: " + templateId));

        User user = userRepo.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found: " + userId));

        Portfolio p = new Portfolio();

        p.setUserId(user.getId());

        p.setTitle(template.getName());

        p.setThumbnail(template.getThumbnailUrl());

        p.setDesignData(template.getDesignData());

        p.setContent("");

        p.setVisibility("private");

        p.setTemplateType(template.getLayout());

        p.setDeviceType("desktop");

        p.setViews(0);

        p.setLikes(0);

        p.setPublic(true);

        p.setEnablePresentation(true);

        return repo.save(p);
    }

    // ================= DELETE =================

    public void delete(Long id) {
        repo.deleteById(id);
    }
}