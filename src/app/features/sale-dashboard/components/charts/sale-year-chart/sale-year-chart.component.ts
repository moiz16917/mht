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
        ctx.strokeStyle = 'rgba(156, 163, 175, 0.3)'; 
        ctx.lineWidth = 1;
        ctx.setLineDash([0, 0]);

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
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)'; 
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);

        // Horizontal line on hover
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();

        // Highlighting vertical line on hover
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();

        ctx.restore();
    }
};

Chart.register(staticVerticalLinesPlugin, hoverCrosshairPlugin);

@Component({
    selector: 'app-sale-year-chart',
    standalone: true,
    imports: [ChartModule],
    templateUrl: './sale-year-chart.component.html',
    styleUrls: ['./sale-year-chart.component.css']
})
export class SaleYearChartComponent {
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
            title: {
                display: true,
                text: 'Sales and Quantity by Year',
                color: '#111827',
                font: { size: 16, weight: '600' }
            },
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
                        const value = createNumberFormatter()(context.parsed.y ?? context.parsed);
                        return `${label}: ${value}`;
                    }
                }
            }
        },
        scales: {
            x: {
                ticks: {
                    color: '#374151'
                },
                grid: {
                    display: false
                }
            },
            y: {
                position: 'left',
                ticks: {
                    color: '#374151',
                    callback: createNumberFormatter()
                },
                title: {
                    display: true,
                    text: 'Amount',
                    color: '#6b7280'
                },
                grid: {
                    color: '#e5e7eb',
                    drawBorder: false
                }
            },
            y1: {
                position: 'right',
                ticks: {
                    color: '#111827'
                },
                title: {
                    display: true,
                    text: 'Qty',
                    color: '#6b7280'
                },
                grid: {
                    drawOnChartArea: false
                }
            }
        }
    };

    constructor() {
        effect(() => {
            this.data.set(this.store.yearChartData());
        });
    }
}