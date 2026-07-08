import { Component, inject } from '@angular/core';
import { SaleDashboardStore } from '../../sale-dashboard.store';
import { CardModule } from 'primeng/card';

import { formatNumber } from '../../../../core/utils/number-formatter.util';

@Component({
  selector: 'app-sale-stats-cards',
  standalone: true,
  imports: [CardModule],
  templateUrl: './sale-stats-cards.component.html',
  styleUrls: ['./sale-stats-cards.component.css']
})
export class SaleStatsCardsComponent {
  store = inject(SaleDashboardStore);

  protected formatCompact(value: number): string {
    return formatNumber(value);
  }

  protected formatExact(value: number): string {
    return value.toLocaleString('en-US');
  }
}
