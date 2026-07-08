import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SaleSummary } from '../models/sale.model';

@Injectable({
  providedIn: 'root'
})
export class SaleApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.url}/SaleDashboard/sales-summary`;

  // Backend controller expects the query param named exactly "user_name"
  getSalesSummary(userName: string): Observable<SaleSummary[]> {
    const params = new HttpParams().set('user_name', (userName ?? '').toUpperCase().trim());
    return this.http.get<SaleSummary[]>(this.apiUrl, { params });
  }
}
