
package com.example.portfolio;

import com.example.portfolio.entity.Portfolio;
import com.example.portfolio.repository.PortfolioRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder {

    private final PortfolioRepository repo;

    public DataSeeder(PortfolioRepository repo) {
        this.repo = repo;
    }

    @PostConstruct
    public void seed() {

        if (repo.count() == 0) {

            Portfolio p = new Portfolio();
            p.setTitle("My Design Portfolio");
            p.setThumbnail("https://images.unsplash.com/photo-1522202176988-66273c2fd55f");

            // ✅ FIX: 必须给 design_data 默认值
            p.setDesignData(getDefaultDesignData());

            repo.save(p);
        }
    }

    // 🎯 模拟 Canva/editor 的初始 JSON
    private String getDefaultDesignData() {
        return """
        {
          "version": "1.0",
          "canvas": {
            "width": 800,
            "height": 600,
            "background": "#ffffff"
          },
          "elements": [
            {
              "type": "text",
              "x": 100,
              "y": 100,
              "text": "My Portfolio",
              "fontSize": 32,
              "color": "#000000"
            }
          ]
        }
        """;
    }
}