import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TemplateService {

  private baseUrl = 'http://localhost:8080/api/templates';

  constructor(private http: HttpClient) {}

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  getById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }
  createFromTemplate(templateId: number) {

    const userId = localStorage.getItem('userId');

    if (!userId) {
      throw new Error('User not logged in');
    }

    return this.http.post(
      `http://localhost:8080/api/portfolios/create-from-template/${templateId}?userId=${userId}`,
      {}
    );
  }
  update(id: number, data: any) {
  return this.http.put(
    `http://localhost:8080/api/templates/${id}`,
    data
  );
}
}
