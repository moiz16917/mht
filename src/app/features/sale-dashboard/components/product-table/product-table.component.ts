import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { SaleDashboardStore } from '../../sale-dashboard.store';
import { LucideFilter, LucideInbox, LucideUsers } from '@lucide/angular';
import { formatNumber } from '../../../../core/utils/number-formatter.util';

@Component({
  selector: 'app-product-table',
  standalone: true,
  imports: [CommonModule, TableModule, CardModule, LucideUsers, LucideFilter, LucideInbox],
  templateUrl: './product-table.component.html',
  styleUrl: './product-table.component.css',
})
export class ProductTableComponent {

  store = inject(SaleDashboardStore);

  partyKpis = computed(() => {
    const rows = this.store.groupedByParties();
    return {
      rowCount: rows.length,
      totalAmount: rows.reduce((s, r) => s + (r.totalAmount ?? 0), 0),
      totalQty: rows.reduce((s, r) => s + (r.totalQty ?? 0), 0),
    };
  });

  getMonthName(monthNo: number): string {
    const date = new Date();
    date.setMonth(monthNo - 1);
    return date.toLocaleString('default', { month: 'long' });
  }

  protected formatValue(value: number): string {
    return formatNumber(value);
  }

}
