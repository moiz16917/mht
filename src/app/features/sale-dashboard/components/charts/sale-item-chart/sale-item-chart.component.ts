import { Component, inject, effect, signal } from '@angular/core';
import { SaleDashboardStore } from '../../../sale-dashboard.store';
import { ChartModule } from 'primeng/chart';
import { createNumberFormatter } from '../../../../../core/utils/number-formatter.util';

@Component({
    selector: 'app-sale-item-chart',
    standalone: true,
    imports: [ChartModule],
    templateUrl: './sale-item-chart.component.html',
    styleUrls: ['./sale-item-chart.component.css']
})
export class SaleItemChartComponent {
    store = inject(SaleDashboardStore);
    data = signal<any>(null);

    options = {
        indexAxis: 'y',
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                callbacks: {
                    label: (context: any) => {
                        const label = context.dataset.label || '';
                        const value = createNumberFormatter()(context.parsed.x);
                        return `${label}: ${value}`;
                    }
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: '#6b7280',
                    callback: createNumberFormatter()
                },
                grid: { color: '#e5e7eb', drawBorder: false }
            },
            y: {
                ticks: { color: '#6b7280' },
                grid: { display: false, drawBorder: false }
            }
        }
    };

    constructor() {
        effect(() => {
            const topItems = this.store.topItems();

            if (topItems.labels.length === 0) {
                this.data.set({ labels: [], datasets: [] });
                return;
            }

            this.data.set({
                labels: topItems.labels,
                datasets: [
                    {
                        label: 'Sales',
                        data: topItems.data,
                        backgroundColor: [
                            '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'
                        ]
                    }
                ]
            });
        });
    }
}
