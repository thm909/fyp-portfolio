package com.example.portfolio.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
@Table(name = "templates")
public class Template {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // ✅ 不要 columnDefinition

    private String name;

    private String thumbnailUrl;

    // ✅ layout = simple string（分类/风格）
    private String layout;

    // ⭐⭐⭐ Canva 核心 JSON
    @Column(columnDefinition = "LONGTEXT")
    private String designData;
}