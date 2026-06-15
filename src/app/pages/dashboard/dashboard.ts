import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  Inject
} from '@angular/core';

import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { PortfolioService } from '../../services/portfolio.service';
import { Subscription } from 'rxjs';
import { PLATFORM_ID } from '@angular/core';

interface Portfolio {
  id: number;
  title?: string;
  thumbnail?: string;
  description?: string;
  updatedAt?: string;
}

@Component({
  standalone: true,
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit, OnDestroy {

  portfolios: Portfolio[] = [];
  filtered: Portfolio[] = [];
  selectedPortfolio: Portfolio | null = null;

  searchText = '';
  loading = false;

  userId: number | null = null;
  recentList: Portfolio[] = [];

  private portfolioSubscription: Subscription | null = null;
  private isBrowser: boolean;

  constructor(
    private service: PortfolioService,
    private router: Router,
    private cd: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  // ================= INIT =================
  ngOnInit(): void {

    if (!this.isBrowser) return;

    const userIdStr = localStorage.getItem('userId');

    if (!userIdStr) {
      console.warn('No userId → redirect login');
      this.router.navigate(['/login']);
      return;
    }

    this.userId = Number(userIdStr);

    this.load();
  }

  ngOnDestroy(): void {
    this.portfolioSubscription?.unsubscribe();
  }

  // ================= LOAD =================
  load(): void {

    if (!this.userId) return;

    this.loading = true;

    this.portfolioSubscription?.unsubscribe();

    this.portfolioSubscription = this.service.getByUser(this.userId).subscribe({
      next: (res) => {

        this.portfolios = (res || []).filter(p => p?.id);

        this.portfolios.sort((a, b) => {
          const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
          const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
          return dateB - dateA;
        });

        this.filtered = [...this.portfolios];
        this.selectedPortfolio = this.portfolios[0] || null;

        this.updateRecent();

        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error('Load error:', err);
        this.loading = false;
      }
    });
  }

  // ================= DELETE =================
  deletePortfolio(id: number, event?: Event): void {

    event?.stopPropagation();

    if (!id) return;
    if (!confirm('Delete this portfolio?')) return;

    this.service.delete(id).subscribe({
      next: () => {
        this.portfolios = this.portfolios.filter(p => p.id !== id);
        this.filtered = this.filtered.filter(p => p.id !== id);

        if (this.selectedPortfolio?.id === id) {
          this.selectedPortfolio = this.portfolios[0] || null;
        }

        this.cd.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // ================= SEARCH =================
  search(): void {

    const text = this.searchText.toLowerCase();

    this.filtered = this.portfolios.filter(p =>
      (p.title || '').toLowerCase().includes(text) ||
      (p.description || '').toLowerCase().includes(text)
    );
  }

  // ================= OPEN =================
  openPortfolio(p: Portfolio): void {

    if (!p?.id) return;

    this.selectedPortfolio = p;

    // ======================
    // SAVE RECENT
    // ======================

    const recent: number[] = JSON.parse(
      localStorage.getItem('recentPortfolio') || '[]'
    );

    const filtered = recent.filter(id => id !== p.id);

    filtered.unshift(p.id);

    localStorage.setItem(
      'recentPortfolio',
      JSON.stringify(filtered.slice(0, 5))
    );

    this.updateRecent();

    this.router.navigate(['/editor', p.id]);
  }

  // ================= RECENT =================
  updateRecent(): void {

    if (!this.isBrowser) return;

    try {
      const ids: number[] = JSON.parse(
        localStorage.getItem('recentPortfolio') || '[]'
      );

      this.recentList = ids
        .map(id => this.portfolios.find(p => p.id === id))
        .filter((p): p is Portfolio => !!p)
        .slice(0, 3);

    } catch {
      this.recentList = [];
    }
  }

  // ================= NAV =================
  create(): void {
    this.router.navigate(['/templates']);
  }

  openTemplates(): void {
    this.router.navigate(['/templates']);
  }

  openSettings(): void {
    this.router.navigate(['/settings']);
  }

  // ================= UI =================
  getThumbnail(p: Portfolio): string {
    return p.thumbnail || 'https://via.placeholder.com/600x400';
  }

  trackById(_: number, item: Portfolio): number {
    return item.id;
  }

  // ================= FEATURED =================
  get featured(): Portfolio | null {
    return this.selectedPortfolio &&
      this.portfolios.some(p => p.id === this.selectedPortfolio?.id)
      ? this.selectedPortfolio
      : this.portfolios[0] || null;
  }
}
