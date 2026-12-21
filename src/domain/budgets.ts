// Presupuestos por categoría (decisión 0023). No depende de React Native.
import { isInYearMonth, type YearMonth } from './dates';

/** Un valor de límite que rige desde un mes (`AAAA-MM`) hasta que otro lo reemplace. `null` = sin límite. */
export type BudgetEntry = { categoryId: string; fromMonth: string; amount: number | null };

type Spend = { categoryId: string; amount: number; paid: boolean; type: 'expense' | 'income'; date: string };

export type BudgetRow = {
  categoryId: string;
  /** Pesos; null si la categoría no tiene límite este mes. */
  limit: number | null;
  paid: number;
  pending: number;
  /** límite − pagado − pendiente; null sin límite. Negativo = se pasó. */
  available: number | null;
  over: boolean;
};

export type BudgetTotal = { limit: number; paid: number; pending: number; available: number; over: boolean };

/** `AAAA-MM` con el mes en base 1, para comparar meses como texto. */
export function monthKey(ym: YearMonth): string {
  return `${ym.year}-${String(ym.month + 1).padStart(2, '0')}`;
}

/** Límite vigente de una categoría en un mes: el valor más reciente que rige desde ese mes o antes. */
export function limitFor(budgets: readonly BudgetEntry[], categoryId: string, month: YearMonth): number | null {
  const key = monthKey(month);
  let best: BudgetEntry | null = null;
  for (const b of budgets) {
    if (b.categoryId !== categoryId || b.fromMonth > key) continue;
    if (!best || b.fromMonth > best.fromMonth) best = b;
  }
  return best?.amount ?? null;
}

/**
 * Estado del mes: una fila por categoría con límite o con gastos (las con límite primero, luego por
 * lo gastado y, a igual gasto, por el límite), y el total de las categorías con límite. Los pendientes cuentan aparte.
 */
export function budgetOverview(
  movements: readonly Spend[],
  budgets: readonly BudgetEntry[],
  month: YearMonth,
): { rows: BudgetRow[]; total: BudgetTotal } {
  const spent = new Map<string, { paid: number; pending: number }>();
  for (const m of movements) {
    if (m.type !== 'expense' || !isInYearMonth(m.date, month)) continue;
    const s = spent.get(m.categoryId) ?? { paid: 0, pending: 0 };
    if (m.paid) s.paid += m.amount;
    else s.pending += m.amount;
    spent.set(m.categoryId, s);
  }

  const ids = new Set<string>([...spent.keys(), ...budgets.map((b) => b.categoryId)]);
  const rows: BudgetRow[] = [];
  for (const categoryId of ids) {
    const limit = limitFor(budgets, categoryId, month);
    const { paid, pending } = spent.get(categoryId) ?? { paid: 0, pending: 0 };
    if (limit === null && paid + pending === 0) continue;
    const available = limit === null ? null : limit - paid - pending;
    rows.push({ categoryId, limit, paid, pending, available, over: available !== null && available < 0 });
  }
  rows.sort((a, b) => {
    if ((a.limit === null) !== (b.limit === null)) return a.limit === null ? 1 : -1;
    return b.paid + b.pending - (a.paid + a.pending) || (b.limit ?? 0) - (a.limit ?? 0);
  });

  const withLimit = rows.filter((r) => r.limit !== null);
  const limit = withLimit.reduce((s, r) => s + (r.limit ?? 0), 0);
  const paid = withLimit.reduce((s, r) => s + r.paid, 0);
  const pending = withLimit.reduce((s, r) => s + r.pending, 0);
  const available = limit - paid - pending;
  return { rows, total: { limit, paid, pending, available, over: available < 0 } };
}
