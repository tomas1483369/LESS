// Estadísticas de LESS. No depende de React Native.
import { isInYearMonth, type YearMonth } from './dates';

type StatEntry = { categoryId: string; amount: number; type: 'expense' | 'income'; paid: boolean; date: string };

export type CategoryShare = { categoryId: string; amount: number; share: number };

/** Lo pagado (o recibido) del mes por categoría para un tipo, de mayor a menor, con su parte del total (0 a 1). */
export function totalsByCategory(
  entries: readonly StatEntry[],
  month: YearMonth,
  type: 'expense' | 'income',
): { total: number; rows: CategoryShare[] } {
  const sums = new Map<string, number>();
  for (const e of entries) {
    if (e.type !== type || !e.paid || !isInYearMonth(e.date, month)) continue;
    sums.set(e.categoryId, (sums.get(e.categoryId) ?? 0) + e.amount);
  }
  const total = [...sums.values()].reduce((a, b) => a + b, 0);
  const rows = [...sums.entries()]
    .map(([categoryId, amount]) => ({ categoryId, amount, share: total > 0 ? amount / total : 0 }))
    .sort((a, b) => b.amount - a.amount);
  return { total, rows };
}

/** Gastos pagados del mes por categoría. */
export function expensesByCategory(entries: readonly StatEntry[], month: YearMonth): { total: number; rows: CategoryShare[] } {
  return totalsByCategory(entries, month, 'expense');
}

export type MonthFlow = { month: YearMonth; income: number; expense: number; net: number };

/** Ingresos y gastos pagados de los `count` meses que terminan en `last`, del más antiguo al más reciente. */
export function monthlyFlow(entries: readonly StatEntry[], last: YearMonth, count: number): MonthFlow[] {
  const months: YearMonth[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const total = last.year * 12 + last.month - i;
    months.push({ year: Math.floor(total / 12), month: total % 12 });
  }
  return months.map((month) => {
    let income = 0;
    let expense = 0;
    for (const e of entries) {
      if (!e.paid || !isInYearMonth(e.date, month)) continue;
      if (e.type === 'income') income += e.amount;
      else expense += e.amount;
    }
    return { month, income, expense, net: income - expense };
  });
}
