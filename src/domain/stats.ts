// Estadísticas de LESS. No depende de React Native.
import { isInYearMonth, type YearMonth } from './dates';

type StatEntry = { categoryId: string; amount: number; type: 'expense' | 'income'; paid: boolean; date: string };

export type CategoryShare = { categoryId: string; amount: number; share: number };

/** Gastos pagados del mes por categoría, de mayor a menor, con su parte del total (0 a 1). */
export function expensesByCategory(entries: readonly StatEntry[], month: YearMonth): { total: number; rows: CategoryShare[] } {
  const sums = new Map<string, number>();
  for (const e of entries) {
    if (e.type !== 'expense' || !e.paid || !isInYearMonth(e.date, month)) continue;
    sums.set(e.categoryId, (sums.get(e.categoryId) ?? 0) + e.amount);
  }
  const total = [...sums.values()].reduce((a, b) => a + b, 0);
  const rows = [...sums.entries()]
    .map(([categoryId, amount]) => ({ categoryId, amount, share: total > 0 ? amount / total : 0 }))
    .sort((a, b) => b.amount - a.amount);
  return { total, rows };
}
