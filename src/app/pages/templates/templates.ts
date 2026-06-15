import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TemplateService } from '../../services/template.service';

@Component({
  selector: 'app-templates',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './templates.html',
  styleUrls: ['./templates.css']
})
export class TemplatesComponent implements OnInit {

  // =========================
  // DATA
  // =========================
  templates: any[] = [];
  filteredTemplates: any[] = [];

  loading = false;
  error: string | null = null;

  searchText: string = '';

  categories: string[] = ['all', 'portfolio', 'cv', 'business'];
  selectedCategory: string = 'all';

  // =========================
  // CANVA PREVIEW STATE
  // =========================
  selectedTemplate: any = null;
  previewDesign: any = null;
  showPreview: boolean = false;

  constructor(
    private service: TemplateService,
    private router: Router
  ) {}

  // =========================
  // INIT
  // =========================
  ngOnInit(): void {
    this.loadTemplates();
  }

  // =========================
  // LOAD TEMPLATES
  // =========================
  loadTemplates(): void {
    this.loading = true;

    this.service.getAll().subscribe({
      next: (res) => {
        this.templates = Array.isArray(res) ? res : [];
        this.filteredTemplates = [...this.templates];
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load templates';
        this.loading = false;
      }
    });
  }

  // =========================
  // FILTER LOGIC
  // =========================
  onSearchChange(): void {
    this.applyFilters();
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.applyFilters();
  }

  applyFilters(): void {
    const keyword = this.searchText.toLowerCase().trim();

    this.filteredTemplates = this.templates.filter(t => {

      const name = (t.name || '').toLowerCase();
      const desc = (t.description || '').toLowerCase();
      const cat = (t.layout || 'portfolio').toLowerCase();

      const matchSearch =
        name.includes(keyword) || desc.includes(keyword);

      const matchCategory =
        this.selectedCategory === 'all' || cat === this.selectedCategory;

      return matchSearch && matchCategory;
    });
  }

  // =========================
  // ⭐ OPEN CANVA PREVIEW
  // =========================
  openTemplate(t: any): void {
    this.selectedTemplate = t;
    this.showPreview = true;

    try {
      this.previewDesign = JSON.parse(t.designData || '{}');
    } catch (e) {
      this.previewDesign = { elements: [] };
    }
  }

  closePreview(): void {
    this.showPreview = false;
    this.selectedTemplate = null;
    this.previewDesign = null;
  }

  // =========================
  // USE TEMPLATE
  // =========================
 useTemplate(t: any): void {
   this.service.createFromTemplate(t.id).subscribe({
     next: (res: any) => {
       // res = NEW portfolio
       this.router.navigate(['/editor', res.id]);
     }
   });
 }
  // =========================
  // IMAGE
  // =========================
  getImage(t: any): string {
    return t.thumbnailUrl || 'https://placehold.co/600x400';
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://placehold.co/600x400';
  }

  trackById(_: number, item: any): number {
    return item.id;
  }

  // =========================
  // ⭐ CANVA RENDER ENGINE
  // =========================
  getElementStyle(el: any) {

    const style: any = {
      position: 'absolute',
      left: el.x + 'px',
      top: el.y + 'px'
    };

    // SIZE
    if (el.width) style.width = el.width + 'px';
    if (el.height) style.height = el.height + 'px';

    // TEXT COLOR
    if (el.type === 'text' && el.color) {
      style.color = el.color;
    }

    // RECT COLOR
    if (el.type === 'rect' && el.color) {
      style.background = el.color;
    }

    // GRADIENT SUPPORT ⭐
    if (el.gradient && Array.isArray(el.gradient)) {
      style.background =
        `linear-gradient(135deg, ${el.gradient[0]}, ${el.gradient[1]})`;
    }

    // RADIUS ⭐ CANVA STYLE
    if (el.radius) {
      style.borderRadius = el.radius + 'px';
    }

    // SHADOW ⭐ CANVA DEPTH
    if (el.shadow) {
      style.boxShadow = '0 12px 30px rgba(0,0,0,0.18)';
    }

    return style;
  }
}
