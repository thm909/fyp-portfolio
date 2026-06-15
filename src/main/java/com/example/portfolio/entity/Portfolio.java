package com.example.portfolio.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "portfolio")
public class Portfolio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String designData;

    @Column(name = "user_id")
    private Long userId;

    private String title;

    private String thumbnail;

    @Column(columnDefinition = "TEXT")
    private String content;

    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    private boolean isPublic = true;

    private String shareToken;

    private String shareLink;

    private boolean enablePresentation = true;

    private Integer views = 0;

    private int likes = 0;

    private String visibility;

    private String templateType;

    private String thumbnailUrl;

    private String deviceType;
}