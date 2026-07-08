import { Component, inject, effect, signal } from '@angular/core';
import Chart from 'chart.js/auto';
import { SaleDashboardStore } from '../../../sale-dashboard.store';
import { ChartModule } from 'primeng/chart';
import { createNumberFormatter } from '../../../../../core/utils/number-formatter.util';

const staticVerticalLinesPlugin = {
    id: 'staticVerticalLines',
    beforeDatasetsDraw(chart: any) {
        const { ctx, chartArea: { top, bottom }, scales: { x } } = chart;

        ctx.save();
        ctx.strokeStyle = 'rgba(156, 163, 175, 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);

        x.ticks.forEach((tick: any, index: number) => {
            const xPos = x.getPixelForTick(index);
            ctx.beginPath();
            ctx.moveTo(xPos, top);
            ctx.lineTo(xPos, bottom);
            ctx.stroke();
        });

        ctx.restore();
    }
};

const hoverCrosshairPlugin = {
    id: 'hoverCrosshair',
    afterDraw(chart: any) {
        const tooltip = chart.tooltip;
        if (!tooltip || !tooltip._active || tooltip._active.length === 0) {
            return;
        }

        const active = tooltip._active[0];
        const ctx = chart.ctx;
        const x = active.element.x;
        const y = active.element.y;
        const { top, bottom, left, right } = chart.chartArea;

        ctx.save();
        ctx.strokeStyle = 'rgba(107, 114, 128, 0.35)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);

        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();

        ctx.restore();
    }
};

Chart.register(staticVerticalLinesPlugin, hoverCrosshairPlugin);

@Component({
    selector: 'app-sale-month-chart',
    standalone: true,
    imports: [ChartModule],
    templateUrl: './sale-month-chart.component.html',
    styleUrls: ['./sale-month-chart.component.css']
})
export class SaleMonthChartComponent {
    store = inject(SaleDashboardStore);
    data = signal<any>(null);

    options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index',
            intersect: false
        },
        plugins: {
            htmlLegend: {},
            legend: {
                labels: {
                    color: '#6b7280'
                }
            },
            tooltip: {
                mode: 'index',
                intersect: false,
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
                ticks: {
                    color: '#6b7280'
                },
                grid: {
                    display: false
                }
            },
            y: {
                ticks: {
                    color: '#6b7280',
                    callback: createNumberFormatter()
                },
                grid: {
                    color: '#e5e7eb',
                    drawBorder: false
                }
            }
        }
    };

    constructor() {
        effect(() => {
            this.data.set(this.store.monthChartData());
        });
    }
}
