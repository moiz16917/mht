import { Component, inject, effect, signal } from '@angular/core';
import { SaleDashboardStore } from '../../../sale-dashboard.store';
import { ChartModule } from 'primeng/chart';
import { createNumberFormatter } from '../../../../../core/utils/number-formatter.util';

@Component({
    selector: 'app-sale-party-chart',
    standalone: true,
    imports: [ChartModule],
    templateUrl: './sale-party-chart.component.html',
    styleUrls: ['./sale-party-chart.component.css']
})
export class SalePartyChartComponent {
    store = inject(SaleDashboardStore);
    data = signal<any>(null);

    options = {
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                callbacks: {
                    label: (context: any) => {
                        const label = context.dataset.label || '';
                        const value = createNumberFormatter()(context.parsed.y);
                        return `${label}: ${value}`;
                    }
                }
            }
        },
        scales: {
            x: {
                ticks: { color: '#6b7280' },
                grid: { display: false, drawBorder: false }
            },
            y: {
                ticks: {
                    color: '#6b7280',
                    callback: createNumberFormatter()
                },
                grid: { color: '#e5e7eb', drawBorder: false }
            }
        }
    };

    constructor() {
        effect(() => {
            const topParties = this.store.topParties();

            if (topParties.labels.length === 0) {
                this.data.set({ labels: [], datasets: [] });
                return;
            }

            this.data.set({
                labels: topParties.labels,
                datasets: [
                    {
                        label: 'Sales',
                        data: topParties.data,
                        backgroundColor: '#f59e0b'
                    }
                ]
            });
        });
    }
}
