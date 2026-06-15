package com.example.portfolio;

import com.example.portfolio.entity.Template;
import com.example.portfolio.repository.TemplateRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class TemplateSeeder {

    private final TemplateRepository repo;

    public TemplateSeeder(TemplateRepository repo) {
        this.repo = repo;
    }

    @PostConstruct
    @Transactional
    public void seed() {

        System.out.println("🔥 Canva Template Seeder START");

        repo.deleteAll();

        // 1️⃣ Minimal Clean
        repo.save(create("Minimal Clean Portfolio",
                "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
                "portfolio",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 1200, "height": 800, "color": "#f9fafb" },
                    { "type": "rect", "x": 80, "y": 120, "width": 1040, "height": 560, "color": "#ffffff", "radius": 20, "shadow": true },
                    { "type": "text", "value": "John Doe", "x": 140, "y": 220, "fontSize": 52, "color": "#111827" },
                    { "type": "text", "value": "Frontend Developer", "x": 140, "y": 300, "fontSize": 22, "color": "#6b7280" }
                  ]
                }
                """));

        // 2️⃣ Gradient Hero
        repo.save(create("Creative Gradient Hero",
                "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
                "portfolio",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 1200, "height": 800, "gradient": ["#6366f1","#a855f7"] },
                    { "type": "text", "value": "Creative Designer", "x": 120, "y": 220, "fontSize": 60, "color": "#ffffff" },
                    { "type": "text", "value": "Build stunning UI & experiences", "x": 120, "y": 300, "fontSize": 24, "color": "rgba(255,255,255,0.85)" }
                  ]
                }
                """));

        // 3️⃣ Corporate Profile
        repo.save(create("Corporate Profile",
                "https://images.unsplash.com/photo-1522071820081-009f0129c71c",
                "business",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 1200, "height": 800, "color": "#f3f4f6" },
                    { "type": "rect", "x": 0, "y": 0, "width": 350, "height": 800, "color": "#1f2937" },
                    { "type": "text", "value": "Company", "x": 80, "y": 200, "fontSize": 28, "color": "#ffffff" },
                    { "type": "text", "value": "Corporate Profile", "x": 420, "y": 200, "fontSize": 46, "color": "#111827" },
                    { "type": "text", "value": "Professional presentation layout", "x": 420, "y": 270, "fontSize": 20, "color": "#6b7280" }
                  ]
                }
                """));

        // 4️⃣ UI/UX Showcase
        repo.save(create("UI/UX Showcase",
                "https://images.unsplash.com/photo-1559028012-481c04fa702d",
                "portfolio",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 1200, "height": 800, "color": "#f9fafb" },
                    { "type": "rect", "x": 100, "y": 140, "width": 400, "height": 520, "color": "#ffffff", "radius": 16, "shadow": true },
                    { "type": "rect", "x": 550, "y": 140, "width": 550, "height": 520, "color": "#ffffff", "radius": 16, "shadow": true },
                    { "type": "text", "value": "UI/UX Case Study", "x": 580, "y": 220, "fontSize": 42, "color": "#111" }
                  ]
                }
                """));

        // 5️⃣ Developer Dark
        repo.save(create("Developer Dark Mode",
                "https://images.unsplash.com/photo-1498050108023-c5249f4df085",
                "developer",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 1200, "height": 800, "color": "#020617" },
                    { "type": "rect", "x": 80, "y": 120, "width": 1040, "height": 560, "color": "#0f172a", "radius": 16 },
                    { "type": "text", "value": "<Hello World />", "x": 140, "y": 220, "fontSize": 48, "color": "#22c55e" },
                    { "type": "text", "value": "Full Stack Developer", "x": 140, "y": 290, "fontSize": 20, "color": "#94a3b8" }
                  ]
                }
                """));

        // 6️⃣ Magazine Layout
        repo.save(create("Magazine Style Layout",
                "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
                "creative",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 80, "y": 100, "width": 480, "height": 600, "color": "#e5e7eb" },
                    { "type": "text", "value": "MAGAZINE", "x": 600, "y": 180, "fontSize": 50, "color": "#111" },
                    { "type": "text", "value": "Editorial Layout", "x": 600, "y": 260, "fontSize": 20, "color": "#555" }
                  ]
                }
                """));

        // 7️⃣ Startup Pitch
        repo.save(create("Startup Pitch Deck",
                "https://images.unsplash.com/photo-1556761175-b413da4baf72",
                "business",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 1200, "height": 800, "gradient": ["#2563eb","#1e3a8a"] },
                    { "type": "text", "value": "Startup Vision", "x": 120, "y": 220, "fontSize": 56, "color": "#ffffff" },
                    { "type": "text", "value": "Pitch your big idea", "x": 120, "y": 300, "fontSize": 22, "color": "rgba(255,255,255,0.85)" }
                  ]
                }
                """));

        // 8️⃣ Student CV
        repo.save(create("Student CV Template",
                "https://images.unsplash.com/photo-1523240795612-9a054b0db644",
                "cv",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 300, "height": 800, "color": "#fbbf24" },
                    { "type": "text", "value": "Student CV", "x": 350, "y": 200, "fontSize": 44, "color": "#111" },
                    { "type": "text", "value": "Education • Skills • Projects", "x": 350, "y": 260, "fontSize": 18, "color": "#555" }
                  ]
                }
                """));

        // 9️⃣ Investor Profile
        repo.save(create("Investor Profile",
                "https://images.unsplash.com/photo-1554224155-6726b3ff858f",
                "business",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 1200, "height": 800, "color": "#111827" },
                    { "type": "text", "value": "Investor Profile", "x": 120, "y": 200, "fontSize": 50, "color": "#ffffff" },
                    { "type": "text", "value": "ROI • Growth • Strategy", "x": 120, "y": 280, "fontSize": 20, "color": "#9ca3af" }
                  ]
                }
                """));

        // 🔟 Glass UI
        repo.save(create("Modern Glass UI",
                "https://images.unsplash.com/photo-1557683316-973673baf926",
                "creative",
                """
                {
                  "width": 1200,
                  "height": 800,
                  "elements": [
                    { "type": "rect", "x": 0, "y": 0, "width": 1200, "height": 800, "gradient": ["#dbeafe","#c7d2fe"] },
                    { "type": "rect", "x": 300, "y": 150, "width": 600, "height": 400, "color": "rgba(255,255,255,0.4)", "radius": 20 },
                    { "type": "text", "value": "Glass UI Design", "x": 420, "y": 320, "fontSize": 36, "color": "#111" }
                  ]
                }
                """));

        System.out.println("✅ Canva Seeder DONE");
        System.out.println("Total Templates = " + repo.count());
    }

    private Template create(String name, String img, String layout, String designData) {
        Template t = new Template();
        t.setName(name);
        t.setThumbnailUrl(img);
        t.setLayout(layout);
        t.setDesignData(designData);
        return t;
    }
}