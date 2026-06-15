package com.example.portfolio.service;

import com.example.portfolio.entity.Template;
import com.example.portfolio.repository.TemplateRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class TemplateService {

    private final TemplateRepository repo;

    public TemplateService(TemplateRepository repo) {
        this.repo = repo;
    }

    public List<Template> getAll() {
        return repo.findAll();
    }

    public Optional<Template> getById(Long id) {
        return repo.findById(id);
    }

    public Template create(Template template) {
        return repo.save(template);
    }

    public Template update(Template template) {
        return repo.save(template);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}