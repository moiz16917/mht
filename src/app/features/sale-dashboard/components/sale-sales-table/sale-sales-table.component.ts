import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SaleDashboardStore } from '../../sale-dashboard.store';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { LucideCalendar, LucideFilter, LucideInbox } from '@lucide/angular';
import { formatNumber } from '../../../../core/utils/number-formatter.util';

@Component({
  selector: 'app-sale-sales-table',
  standalone: true,
  imports: [CommonModule, TableModule, CardModule, LucideCalendar, LucideFilter, LucideInbox],
  templateUrl: './sale-sales-table.component.html',
  styleUrls: ['./sale-sales-table.component.css']
})
export class SaleSalesTableComponent {
  store = inject(SaleDashboardStore);
  // rowClick = output<{ year: string, month: number }>();

  monthKpis = computed(() => {
    const rows = this.store.filteredMonthData();
    const totalAmount = rows.reduce((s, r) => s + (r.totalAmount ?? 0), 0);
    const totalQty = rows.reduce((s, r) => s + (r.totalQty ?? 0), 0);
    const totalTargetAmount = rows.reduce((s, r) => s + (r.totalTargetAmount ?? 0), 0);
    const achievementRate = totalTargetAmount > 0 ? Math.round((totalAmount / totalTargetAmount) * 10000) / 100 : 0;
    return {
      rowCount: rows.length,
      totalAmount,
      totalQty,
      totalTargetAmount,
      achievementRate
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

  // onRowSelect(event: any) {
  //   console.log('Row selected:', event);
  //   const data: SaleSummary = event.data;
  //   if (data.monthNo) {
  //     this.rowClick.emit({ year: data.yearTitle, month: data.monthNo });
  //   }
  // }
}
