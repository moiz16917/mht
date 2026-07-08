import { Injectable, inject } from '@angular/core';
import { SaleDashboardStore } from '../../features/sale-dashboard/sale-dashboard.store';

/**
 * Thin facade so feature pages don't talk to the store directly.
 * Currently just triggers a live fetch from the backend (SaleDashboardController)
 * for the logged-in salesman.
 */
@Injectable({
  providedIn: 'root'
})
export class DashboardDataFacadeService {
  private readonly store = inject(SaleDashboardStore);

  loadDashboardData(_showLoader: boolean = false): void {
    // Passing [] makes the store fall back to a live API call
    // using the logged-in username stored in localStorage.
    this.store.processSaleDashboardData([]);
  }
}
