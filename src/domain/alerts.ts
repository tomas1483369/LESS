// Reglas de las alertas de gasto (decisión 0025). No depende de React Native.

/** Qué umbral del presupuesto se cruzó con un gasto: 'near' (80 %), 'over' (100 %) o null. */
export function budgetCrossing(limit: number | null, spentBefore: number, spentAfter: number): 'near' | 'over' | null {
  if (limit === null || limit <= 0) return null;
  if (spentBefore <= limit && spentAfter > limit) return 'over';
  const near = limit * 0.8;
  if (spentBefore < near && spentAfter >= near && spentAfter <= limit) return 'near';
  return null;
}

type Spend = { date: string; amount: number; paid: boolean; type: 'expense' | 'income' };

/** Margen y mínimo para avisar que el mes va más rápido de lo normal. */
const PACE_RATIO = 1.3;
const PACE_MIN_DIFF = 50_000;

/**
 * Compara lo gastado (pagado) este mes hasta hoy con el promedio de los 3 meses anteriores hasta el
 * mismo día. Solo cuentan los meses con algún gasto. Devuelve null si va normal o si no hay con qué comparar.
 */
export function spendingPace(movements: readonly Spend[], today: Date): { soFar: number; typical: number; ratio: number } | null {
  const day = today.getDate();
  const key = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, '0')}`;
  const months = [0, 1, 2, 3].map((back) => {
    const d = new Date(today.getFullYear(), today.getMonth() - back, 1);
    return key(d.getFullYear(), d.getMonth());
  });
  const upToDay = new Map<string, number>();
  const whole = new Map<string, number>();
  for (const m of movements) {
    if (m.type !== 'expense' || !m.paid) continue;
    const mk = m.date.slice(0, 7);
    if (!months.includes(mk)) continue;
    whole.set(mk, (whole.get(mk) ?? 0) + m.amount);
    if (Number(m.date.slice(8, 10)) <= day) upToDay.set(mk, (upToDay.get(mk) ?? 0) + m.amount);
  }
  const previous = months.slice(1).filter((mk) => (whole.get(mk) ?? 0) > 0);
  if (previous.length === 0) return null;
  const typical = Math.round(previous.reduce((s, mk) => s + (upToDay.get(mk) ?? 0), 0) / previous.length);
  const soFar = upToDay.get(months[0]) ?? 0;
  if (typical <= 0 || soFar < typical * PACE_RATIO || soFar - typical < PACE_MIN_DIFF) return null;
  return { soFar, typical, ratio: Math.round((soFar / typical) * 10) / 10 };
}

/** Un gasto es «grande» si supera 3 veces la mediana de su categoría (con al menos 5 gastos previos) y $50.000. */
export function bigExpense(amount: number, previous: readonly number[]): { typical: number; times: number } | null {
  if (previous.length < 5 || amount < 50_000) return null;
  const sorted = [...previous].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const typical = sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  if (typical <= 0 || amount < typical * 3) return null;
  return { typical, times: Math.round((amount / typical) * 10) / 10 };
}
