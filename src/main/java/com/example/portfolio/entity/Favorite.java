package com.example.portfolio.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Favorite {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    private Long portfolioId;
}