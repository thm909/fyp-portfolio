import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Portfolio } from '../models/portfolio.model';

@Injectable({
  providedIn: 'root'
})
export class PortfolioService {

  private api = 'http://localhost:8080/api/portfolios';

  constructor(private http: HttpClient) {}

  // =========================
  // ⭐ SAFE USER ID（不会炸）
  // =========================
  private getUserId(): number | null {
    const id = localStorage.getItem('userId');
    return id ? +id : null;
  }

  // =========================
  // BASIC CRUD
  // =========================
  getByUser(userId: number): Observable<Portfolio[]> {
    return this.http.get<Portfolio[]>(`${this.api}/user/${userId}`);
  }

  getById(id: number): Observable<Portfolio> {
    return this.http.get<Portfolio>(`${this.api}/${id}`);
  }

  create(p: Portfolio): Observable<Portfolio> {

    const userId = this.getUserId();
    if (userId) p.userId = userId;

    return this.http.post<Portfolio>(this.api, p);
  }

  update(id: number, p: Portfolio): Observable<Portfolio> {

    const userId = this.getUserId();
    if (userId && !p.userId) {
      p.userId = userId;
    }

    return this.http.put<Portfolio>(`${this.api}/${id}`, p);
  }

  delete(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }

  getAll(): Observable<Portfolio[]> {
    return this.http.get<Portfolio[]>(this.api);
  }

  // =========================
  // ⭐ FIXED create-from-template
  // =========================
  createFromTemplate(templateId: number): Observable<Portfolio> {

    const userId = Number(localStorage.getItem('userId'));

    return this.http.post<Portfolio>(
      `http://localhost:8080/api/portfolios/create-from-template/${templateId}?userId=${userId}`,
      {}
    );
  }

  // =========================
  // DASHBOARD helper
  // =========================
  getMyPortfolios(): Observable<Portfolio[]> {

    const userId = this.getUserId();

    if (!userId) {
      return new Observable<Portfolio[]>();
    }

    return this.getByUser(userId);
  }
}
