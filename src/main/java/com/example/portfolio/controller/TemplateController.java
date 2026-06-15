package com.example.portfolio.controller;

import com.example.portfolio.entity.Template;
import com.example.portfolio.service.TemplateService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/templates")
@CrossOrigin(origins = "http://localhost:4200")
public class TemplateController {

    private final TemplateService service;

    public TemplateController(TemplateService service) {
        this.service = service;
    }

    @GetMapping
    public List<Template> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Template getById(@PathVariable Long id) {
        return service.getById(id).orElse(null);
    }

    @PostMapping
    public Template create(@RequestBody Template template) {
        return service.create(template);
    }

    @PutMapping("/{id}")
    public Template update(@PathVariable Long id, @RequestBody Template template) {
        template.setId(id);
        return service.update(template);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}