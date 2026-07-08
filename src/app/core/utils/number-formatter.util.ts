/**
 * Compact number formatter, e.g. 1200 -> "1.2K", 3400000 -> "3.4M".
 * Used across the sale dashboard cards/tables.
 */
export function formatNumber(value: number | null | undefined): string {
  const num = Number(value ?? 0);
  const abs = Math.abs(num);

  if (abs >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(2).replace(/\.00$/, '') + 'B';
  }
  if (abs >= 1_000_000) {
    return (num / 1_000_000).toFixed(2).replace(/\.00$/, '') + 'M';
  }
  if (abs >= 1_000) {
    return (num / 1_000).toFixed(2).replace(/\.00$/, '') + 'K';
  }
  return num.toLocaleString('en-US');
}

/**
 * Returns a formatter function suitable for use directly as a
 * Chart.js tick/tooltip callback: (value) => string
 */
export function createNumberFormatter(): (value: number | string) => string {
  return (value: number | string) => formatNumber(Number(value));
}
