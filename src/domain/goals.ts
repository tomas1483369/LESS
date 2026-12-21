// Metas de ahorro (decisión 0026). No depende de React Native.

/** Lo ahorrado en una meta: aportes menos retiros (en pesos), nunca menos de 0. */
export function goalSaved(contributions: readonly { amount: number }[]): number {
  return Math.max(0, contributions.reduce((s, c) => s + c.amount, 0));
}

export type GoalProgress = {
  saved: number;
  remaining: number;
  /** 0 a 100, entero. */
  percent: number;
  done: boolean;
  /** Meses que quedan hasta la fecha, contando el actual; null sin fecha. */
  monthsLeft: number | null;
  /** Cuánto apartar por mes para llegar a tiempo (redondeado a mil hacia arriba); null si no aplica. */
  perMonth: number | null;
  /** La fecha pasó y la meta no se cumplió. */
  overdue: boolean;
};

/** Progreso de una meta con objetivo `target` (pesos) y fecha límite opcional `deadline` (`AAAA-MM-DD`). */
export function goalProgress(target: number, saved: number, deadline: string | null, today: Date = new Date()): GoalProgress {
  const remaining = Math.max(0, target - saved);
  const done = target > 0 && saved >= target;
  const percent = target > 0 ? Math.min(100, Math.floor((saved / target) * 100)) : 0;
  if (!deadline) return { saved, remaining, percent, done, monthsLeft: null, perMonth: null, overdue: false };

  const [y, m, d] = deadline.split('-').map(Number);
  const end = new Date(y, m - 1, d);
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const overdue = !done && end < startOfToday;
  const monthsLeft = overdue ? 0 : Math.max(1, (y - today.getFullYear()) * 12 + (m - 1 - today.getMonth()) + 1);
  const perMonth = done || overdue ? null : Math.ceil(remaining / monthsLeft / 1000) * 1000;
  return { saved, remaining, percent, done, monthsLeft, perMonth, overdue };
}
