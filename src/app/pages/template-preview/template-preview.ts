import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TemplateService } from '../../services/template.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-template-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './template-preview.html',
  styleUrls: ['./template-preview.css']
})
export class TemplatePreviewComponent implements OnInit {

  template: any;
  design: any = { elements: [], width: 1200, height: 800 };

  constructor(
    private route: ActivatedRoute,
    private service: TemplateService
  ) {}

  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.service.getById(id).subscribe({
      next: (res) => {
        this.template = res;

        try {
          const parsed =
            typeof res.designData === 'string'
              ? JSON.parse(res.designData)
              : res.designData;

          this.design = {
            width: parsed?.width || 1200,
            height: parsed?.height || 800,
            elements: parsed?.elements || []
          };

        } catch (e) {
          console.error('parse error', e);
          this.design = { elements: [], width: 1200, height: 800 };
        }

        console.log('DESIGN:', this.design);
      },
      error: (err) => {
        console.error('API error', err);
      }
    });
  }

  // =========================
  // CANVA STYLE HELPERS
  // =========================

  getRectStyle(el: any) {
    return {
      position: 'absolute',
      left: el.x + 'px',
      top: el.y + 'px',
      width: el.width + 'px',
      height: el.height + 'px',

      background: this.getBackground(el),
      borderRadius: el.radius ? el.radius + 'px' : '0px',

      boxShadow: el.shadow
        ? '0 10px 25px rgba(0,0,0,0.15)'
        : 'none'
    };
  }

  getTextStyle(el: any) {
    return {
      position: 'absolute',
      left: el.x + 'px',
      top: el.y + 'px',
      fontSize: el.fontSize + 'px',
      color: el.color || '#000'
    };
  }

  getBackground(el: any): string {
    if (el.gradient && Array.isArray(el.gradient)) {
      return `linear-gradient(135deg, ${el.gradient[0]}, ${el.gradient[1]})`;
    }
    return el.color || 'transparent';
  }
}
