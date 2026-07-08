import { Component, computed, inject, OnInit } from '@angular/core';
import { SaleStatsCardsComponent } from './components/sale-stats-cards/sale-stats-cards.component';
import { SaleFiltersPanelComponent } from './components/sale-filters-panel/sale-filters-panel.component';
import { SaleYearChartComponent } from './components/charts/sale-year-chart/sale-year-chart.component';
import { SaleMonthChartComponent } from './components/charts/sale-month-chart/sale-month-chart.component';
import { SaleItemChartComponent } from './components/charts/sale-item-chart/sale-item-chart.component';
import { SaleSalesTableComponent } from './components/sale-sales-table/sale-sales-table.component';
import { ItemTableComponent } from "./components/item-table/item-table.component";
import { DashboardDataFacadeService } from '../../core/facades';
import { SecurityService } from '../../shared/services';
import { SaleDashboardStore } from './sale-dashboard.store';

@Component({
  selector: 'app-sale-dashboard-page',
  standalone: true,
  imports: [
    SaleStatsCardsComponent,
    SaleFiltersPanelComponent,
    SaleYearChartComponent,
    SaleMonthChartComponent,
    SaleItemChartComponent,
    SaleSalesTableComponent,
    ItemTableComponent,
  ],
  templateUrl: './sale-dashboard-page.component.html',
  styleUrls: ['./sale-dashboard-page.component.css']
})
export class SaleDashboardPageComponent implements OnInit {

  dashboard = inject(DashboardDataFacadeService);
  securityService = inject(SecurityService);
  store = inject(SaleDashboardStore);

  
  userName = computed(() => {
    const savedUser = localStorage.getItem('username');
    return savedUser ? savedUser : (this.securityService.tokenVm()?.name ?? '');
  });

  ngOnInit(): void {
    this.dashboard.loadDashboardData(true);
  }
}