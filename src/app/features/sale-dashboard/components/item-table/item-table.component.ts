import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { SaleDashboardStore } from '../../sale-dashboard.store';
import { LucideFilter, LucideInbox, LucideLayoutGrid } from '@lucide/angular';
import { formatNumber } from '../../../../core/utils/number-formatter.util';

@Component({
  selector: 'app-item-table',
  standalone: true,
  imports: [CommonModule, TableModule, CardModule, LucideLayoutGrid, LucideFilter, LucideInbox],
  templateUrl: './item-table.component.html',
  styleUrl: './item-table.component.css',
})
export class ItemTableComponent {

  store = inject(SaleDashboardStore);

  itemKpis = computed(() => {
    const rows = this.store.groupedByItems();
    return {
      rowCount: rows.length,
      totalAmount: rows.reduce((s, r) => s + (r.totalAmount ?? 0), 0),
      totalTargetAmount: rows.reduce((s, r) => s + (r.totalTargetAmount ?? 0), 0),
      totalQty: rows.reduce((s, r) => s + (r.totalQty ?? 0), 0),
    };
  });

  selectedItem: { itemId: string; itemTitle: string; totalAmount: number; totalTargetAmount: number; totalQty: number } | null = null;

  itemSummaryTitle = computed(() => {
    const selectedItems = this.store.selectedItems();
    const items = this.store.itemOptions();
    if (selectedItems.length === 1) {
      const selectedItem = items.find(item => item.itemId === selectedItems[0]);
      return selectedItem ? `${selectedItem.itemTitle} sales summary` : 'Item sales summary';
    }
    return 'Overall item sales summary';
  });

  onRowSelect(event: any) {
    const row = event.data;
    if (!row || !row.itemId) {
      return;
    }

    this.selectedItem = row;
    this.store.updateFilters(
      this.store.selectedYears(),
      this.store.selectedMonths(),
      [row.itemId]
    );
  }

  onRowUnselect() {
    this.selectedItem = null;
    this.store.updateFilters(
      this.store.selectedYears(),
      this.store.selectedMonths(),
      []
    );
  }

  getMonthName(monthNo: number): string {
    const date = new Date();
    date.setMonth(monthNo - 1);
    return date.toLocaleString('default', { month: 'long' });
  }

  protected formatValue(value: number): string {
    return formatNumber(value);
  }

}
