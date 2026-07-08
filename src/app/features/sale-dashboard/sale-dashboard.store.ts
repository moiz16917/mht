import { Injectable, computed, signal, inject } from '@angular/core';
import { SaleSummary, SaleStats, SaleItem } from '../../core/models/sale.model';
import { SaleApiService } from '../../core/services/sale-api.service';

const CHART_COLORS = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
    '#4f46e5', '#a855f7', '#be185d', '#059669',
    '#06b6d4', '#0891b2', '#22c55e', '#65a30d',
    '#f97316', '#eab308', '#fb923c', '#a3e635',
    '#6b7280', '#a1a1aa', '#7c3aed', '#db2777'
];

const MONTH_NAME_MAP: Record<string, number> = {
    jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
    apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
    aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10,
    october: 10, nov: 11, november: 11, dec: 12, december: 12
};

interface NormalizedSale {
    salesMan: string;
    yearTitle: string;
    monthNo: number;
    monthLabel: string;
    itemId: string;
    itemTitle: string;
    saleAmount: number;
    targetAmount: number;
    achTarget: number;
    totalQty: number;
}

interface MonthRow {
    yearTitle: string;
    monthNo: number;
    monthLabel: string;
    totalAmount: number;
    totalQty: number;
    totalTargetAmount: number;
}

interface GroupedPartySummary {
    partyId: string;
    partyTitle: string;
    totalAmount: number;
    totalQty: number;
}

interface GroupedItemSummary {
    itemId: string;
    itemTitle: string;
    totalAmount: number;
    totalTargetAmount: number;
    totalQty: number;
}

function parseMonthValue(source: string): { yearTitle: string; monthNo: number; monthLabel: string } {
    const trimmed = (source ?? '').trim();
    if (!trimmed) {
        return { yearTitle: '', monthNo: 0, monthLabel: '' };
    }

    const yearMatch = trimmed.match(/(\d{4})$/);
    const yearTitle = yearMatch ? yearMatch[1] : '';
    const monthLabel = trimmed.replace(/\d/g, '').trim();
    const monthNo = MONTH_NAME_MAP[monthLabel.toLowerCase()] ?? 0;

    return {
        yearTitle,
        monthNo,
        monthLabel: monthLabel || trimmed
    };
}

function normalizeSale(summary: SaleSummary): NormalizedSale {
    const month = parseMonthValue(summary.MMONTH);
    const itemTitle = summary.MAIN_TITLE ?? '';

    return {
        salesMan: summary.SALEMAN ?? '',
        yearTitle: month.yearTitle,
        monthNo: month.monthNo,
        monthLabel: month.monthLabel,
        itemId: itemTitle,
        itemTitle,
        saleAmount: Number(summary.SALE_AMOUNT ?? 0),
        targetAmount: Number(summary.TARGET_AMOUNT ?? 0),
        achTarget: Number(summary.ACH_TARGET ?? 0),
        totalQty: Number(summary.TOTAL_QTY ?? 0)
    };
}

@Injectable({
    providedIn: 'root'
})
export class SaleDashboardStore {
    saleService = inject(SaleApiService);

    readonly rawData = signal<SaleSummary[]>([]);
    readonly selectedYears = signal<string[]>([]);
    readonly selectedMonths = signal<number[]>([]);
    readonly selectedItems = signal<string[]>([]);

    readonly yearOptions = signal<Array<{ label: string; value: string }>>([]);
    readonly itemOptions = signal<SaleItem[]>([]);
    readonly isLoading = signal<boolean>(false);

    readonly filteredRawData = computed<NormalizedSale[]>(() => {
        const years = this.selectedYears();
        const months = this.selectedMonths();
        const items = this.selectedItems();
        const allData = this.rawData().map(normalizeSale);

        const hasFilters = years.length > 0 || months.length > 0 || items.length > 0;
        if (!hasFilters) {
            return allData;
        }

        return allData.filter(d => {
            const yearMatch = years.length === 0 || years.includes(d.yearTitle);
            const monthMatch = months.length === 0 || (d.monthNo > 0 && months.includes(d.monthNo));
            const itemMatch = items.length === 0 || items.includes(d.itemId);
            return yearMatch && monthMatch && itemMatch;
        });
    });

    readonly filteredMonthData = computed<MonthRow[]>(() => {
        const data = this.filteredRawData();
        const monthSummaryMap = new Map<string, MonthRow>();

        data.forEach(d => {
            if (d.monthNo <= 0 || !d.yearTitle) return;

            const monthKey = `${d.yearTitle}-${d.monthNo}`;
            const current = monthSummaryMap.get(monthKey) || {
                yearTitle: d.yearTitle,
                monthNo: d.monthNo,
                monthLabel: d.monthLabel,
                totalAmount: 0,
                totalQty: 0,
                totalTargetAmount: 0
            };

            current.totalAmount += d.saleAmount;
            current.totalQty += d.totalQty;
            current.totalTargetAmount += d.targetAmount;
            monthSummaryMap.set(monthKey, current);
        });

        return Array.from(monthSummaryMap.values()).sort((a, b) => {
            if (a.yearTitle !== b.yearTitle) {
                return a.yearTitle.localeCompare(b.yearTitle);
            }
            return a.monthNo - b.monthNo;
        });
    });

    readonly dashboardStats = computed<SaleStats>(() => {
        const data = this.filteredRawData();

        const totalAmount = data.reduce((sum, row) => sum + row.saleAmount, 0);
        const totalTargetAmount = data.reduce((sum, row) => sum + row.targetAmount, 0);
        const totalQty = data.reduce((sum, row) => sum + row.totalQty, 0);
        const totalItems = data.reduce((sum, row) => sum + row.totalQty, 0);
        const achievementRate = totalTargetAmount > 0
            ? Math.round((totalAmount / totalTargetAmount) * 10000) / 100
            : 0;

        return { totalAmount, totalQty, totalItems, totalTargetAmount, achievementRate };
    });

    readonly yearChartData = computed(() => {
        const data = this.filteredRawData();
        const yearMap = new Map<string, { totalAmount: number; totalQty: number }>();

        data.forEach(d => {
            if (!d.yearTitle) return;
            const current = yearMap.get(d.yearTitle) || { totalAmount: 0, totalQty: 0 };
            current.totalAmount += d.saleAmount;
            current.totalQty += d.totalQty;
            yearMap.set(d.yearTitle, current);
        });

        const years = Array.from(yearMap.keys()).sort();
        const summaries = years.map(year => yearMap.get(year)!);

        return {
            labels: years,
            datasets: [
                {
                    label: 'Total Sale Amount',
                    data: summaries.map(summary => summary.totalAmount),
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.18)',
                    fill: true,
                    tension: 0.35,
                    pointRadius: 0,
                    pointHoverRadius: 8,
                    yAxisID: 'y'
                },
                {
                    label: 'Total Quantity',
                    data: summaries.map(summary => summary.totalQty),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.18)',
                    fill: true,
                    tension: 0.35,
                    pointRadius: 0,
                    pointHoverRadius: 8,
                    yAxisID: 'y1'
                }
            ]
        };
    });

    readonly monthChartData = computed(() => {
        const data = this.filteredMonthData();
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const yearMonthMap = new Map<string, Map<number, number>>();

        data.forEach(row => {
            const yearKey = row.yearTitle;
            if (!yearMonthMap.has(yearKey)) {
                yearMonthMap.set(yearKey, new Map<number, number>());
            }
            yearMonthMap.get(yearKey)!.set(row.monthNo, row.totalAmount);
        });

        const years = Array.from(yearMonthMap.keys()).sort();
        return {
            labels: monthNames,
            datasets: years.map((year, index) => {
                const monthMap = yearMonthMap.get(year)!;
                return {
                    label: year,
                    data: Array.from({ length: 12 }, (_, i) => monthMap.get(i + 1) ?? null),
                    borderColor: CHART_COLORS[index % CHART_COLORS.length],
                    backgroundColor: CHART_COLORS[index % CHART_COLORS.length],
                    tension: 0.4,
                    fill: false,
                    spanGaps: true,
                    pointRadius: 5,
                    pointHitRadius: 20,
                    pointHoverRadius: 8,
                    showLine: true
                };
            })
        };
    });

    readonly topParties = computed(() => {
        const data = this.filteredRawData();
        const partyMap = new Map<string, number>();

        data.forEach(row => {
            const partyName = row.salesMan || 'Unknown';
            const current = partyMap.get(partyName) || 0;
            partyMap.set(partyName, current + row.saleAmount);
        });

        return Array.from(partyMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .reduce((acc, [label, data]) => {
                acc.labels.push(label);
                acc.data.push(data);
                return acc;
            }, { labels: [] as string[], data: [] as number[] });
    });

    readonly topItems = computed(() => {
        const data = this.filteredRawData();
        const itemMap = new Map<string, number>();

        data.forEach(row => {
            if (!row.itemTitle) return;
            const current = itemMap.get(row.itemTitle) || 0;
            itemMap.set(row.itemTitle, current + row.saleAmount);
        });

        return Array.from(itemMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .reduce((acc, [label, data]) => {
                acc.labels.push(label);
                acc.data.push(data);
                return acc;
            }, { labels: [] as string[], data: [] as number[] });
    });

    readonly groupedByParties = computed<GroupedPartySummary[]>(() => {
        const data = this.filteredRawData();
        const partyMap = new Map<string, GroupedPartySummary>();

        data.forEach(row => {
            const partyId = row.salesMan || 'unknown';
            if (!partyMap.has(partyId)) {
                partyMap.set(partyId, { partyId, partyTitle: partyId, totalAmount: 0, totalQty: 0 });
            }
            const group = partyMap.get(partyId)!;
            group.totalAmount += row.saleAmount;
            group.totalQty += row.totalQty;
        });

        return Array.from(partyMap.values()).sort((a, b) => b.totalAmount - a.totalAmount);
    });

    readonly groupedByItems = computed<GroupedItemSummary[]>(() => {
        const data = this.filteredRawData();
        const itemMap = new Map<string, GroupedItemSummary>();

        data.forEach(row => {
            if (!row.itemId) return;
            if (!itemMap.has(row.itemId)) {
                itemMap.set(row.itemId, {
                    itemId: row.itemId,
                    itemTitle: row.itemTitle,
                    totalAmount: 0,
                    totalTargetAmount: 0,
                    totalQty: 0
                });
            }
            const group = itemMap.get(row.itemId)!;
            group.totalAmount += row.saleAmount;
            group.totalTargetAmount += row.targetAmount;
            group.totalQty += row.totalQty;
        });

        return Array.from(itemMap.values()).sort((a, b) => b.totalAmount - a.totalAmount);
    });

    updateFilters(years: string[], months: number[], items: string[]) {
        this.selectedYears.set(years);
        this.selectedMonths.set(months);
        this.selectedItems.set(items);
    }

    // --- LOGIC FOR REAL-TIME BACKEND CALL ---
   // --- LOGIC FOR REAL-TIME BACKEND CALL ---
    public processSaleDashboardData(saleSummaries: SaleSummary[]) {
        // Agar data pehle se araha ho toh set karein warna API use hogi
        if (saleSummaries && saleSummaries.length > 0) {
            this.setInitialData(saleSummaries);
            return;
        }

        // Localstorage se dynamic logged-in user check karega
        const username = localStorage.getItem('username') || 'ABDUL.QADIR';
        this.isLoading.set(true);

        // Yahan brackets ka syntax standard curly braces {} ke sath sahi kar diya hai
        this.saleService.getSalesSummary(username).subscribe({
            next: (data: SaleSummary[]) => {
                this.setInitialData(data);
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error("Dashboard failed to fetch live table records", err);
                this.isLoading.set(false);
            }
        });
    }

    private setInitialData(saleSummaries: SaleSummary[]) {
        this.rawData.set(saleSummaries);

        const yearSet = new Set<string>();
        const itemMap = new Map<string, SaleItem>();

        saleSummaries.forEach(summary => {
            const normalized = normalizeSale(summary);
            if (normalized.yearTitle) {
                yearSet.add(normalized.yearTitle);
            }
            if (normalized.itemId) {
                itemMap.set(normalized.itemId, {
                    itemId: normalized.itemId,
                    itemTitle: normalized.itemTitle
                });
            }
        });

        const years = Array.from(yearSet).sort((a, b) => b.localeCompare(a));
        this.yearOptions.set(years.map(year => ({ label: year, value: year })));
        this.itemOptions.set(Array.from(itemMap.values()));
    }
}