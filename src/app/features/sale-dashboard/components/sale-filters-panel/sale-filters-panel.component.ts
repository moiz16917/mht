import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MultiSelectModule } from 'primeng/multiselect';
import { SaleDashboardStore } from '../../sale-dashboard.store';

@Component({
  selector: 'app-sale-filters-panel',
  standalone: true,
  imports: [FormsModule, MultiSelectModule],
  templateUrl: './sale-filters-panel.component.html',
  styleUrls: ['./sale-filters-panel.component.css']
})
export class SaleFiltersPanelComponent {
  store = inject(SaleDashboardStore);

  yearOptions = this.store.yearOptions;
  monthOptions = [
    { label: 'January', value: 1 },
    { label: 'February', value: 2 },
    { label: 'March', value: 3 },
    { label: 'April', value: 4 },
    { label: 'May', value: 5 },
    { label: 'June', value: 6 },
    { label: 'July', value: 7 },
    { label: 'August', value: 8 },
    { label: 'September', value: 9 },
    { label: 'October', value: 10 },
    { label: 'November', value: 11 },
    { label: 'December', value: 12 }
  ];

  itemOptions = this.store.itemOptions;
  selectedYears: string[] = [];
  selectedMonths: number[] = [];
  selectedItems: string[] = [];

  onFilterChange() {
    this.store.updateFilters(this.selectedYears, this.selectedMonths, this.selectedItems);
  }
}
