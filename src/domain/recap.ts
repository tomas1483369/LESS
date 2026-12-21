// Resumen mensual y anual («este mes gastaste menos»). No depende de React Native.
import type { CategoryShare } from './stats';

type Entry = { categoryId: string; amount: number; type: 'expense' | 'income'; paid: boolean; date: string };

export type RecapPeriod = { kind: 'month'; year: number; month: number } | { kind: 'year'; year: number };

export type Recap = {
  income: number;
  expense: number;
  /** Ingresos menos gastos (negativo si gastaste más de lo que entró). */
  saved: number;
  /** Parte de los ingresos que quedó (null sin ingresos). */
  savedRate: number | null;
  count: number;
  /** Gasto del mes o año anterior. */
  previousExpense: number;
  /** Cambio del gasto frente al periodo anterior (0.2 = 20 % más); null si antes no hubo gastos. */
  expenseChange: number | null;
  /** Las 3 categorías de más gasto. */
  top: CategoryShare[];
  /** Solo en el anual: el mes (0-11) de más y de menos gasto, entre los que tuvieron gastos. */
  months?: { highest: { month: number; expense: number }; lowest: { month: number; expense: number } } | null;
};

function inPeriod(date: string, p: RecapPeriod): boolean {
  const y = Number(date.slice(0, 4));
  return p.kind === 'year' ? y === p.year : y === p.year && Number(date.slice(5, 7)) - 1 === p.month;
}

function previous(p: RecapPeriod): RecapPeriod {
  if (p.kind === 'year') return { kind: 'year', year: p.year - 1 };
  return p.month === 0 ? { kind: 'month', year: p.year - 1, month: 11 } : { kind: 'month', year: p.year, month: p.month - 1 };
}

/** Lo pagado o recibido del periodo, comparado con el anterior. Los pendientes no cuentan. */
export function recap(entries: readonly Entry[], period: RecapPeriod): Recap {
  const prev = previous(period);
  let income = 0;
  let expense = 0;
  let previousExpense = 0;
  let count = 0;
  const byCategory = new Map<string, number>();
  const byMonth = new Map<number, number>();
  for (const e of entries) {
    if (!e.paid) continue;
    if (inPeriod(e.date, period)) {
      count += 1;
      if (e.type === 'income') income += e.amount;
      else {
        expense += e.amount;
        byCategory.set(e.categoryId, (byCategory.get(e.categoryId) ?? 0) + e.amount);
        const m = Number(e.date.slice(5, 7)) - 1;
        byMonth.set(m, (byMonth.get(m) ?? 0) + e.amount);
      }
    } else if (e.type === 'expense' && inPeriod(e.date, prev)) previousExpense += e.amount;
  }
  const top = [...byCategory.entries()]
    .map(([categoryId, amount]) => ({ categoryId, amount, share: expense > 0 ? amount / expense : 0 }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);
  const result: Recap = {
    income,
    expense,
    saved: income - expense,
    savedRate: income > 0 ? (income - expense) / income : null,
    count,
    previousExpense,
    expenseChange: previousExpense > 0 ? (expense - previousExpense) / previousExpense : null,
    top,
  };
  if (period.kind === 'year') {
    const months = [...byMonth.entries()].map(([month, value]) => ({ month, expense: value }));
    result.months = months.length
      ? {
          highest: months.reduce((a, b) => (b.expense > a.expense ? b : a)),
          lowest: months.reduce((a, b) => (b.expense < a.expense ? b : a)),
        }
      : null;
  }
  return result;
}
