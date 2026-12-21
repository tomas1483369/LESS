// Evolución del saldo total. No depende de React Native.
import { localISODate } from './dates';

type Entry = { accountId: string; date: string; type: 'expense' | 'income'; amount: number; paid: boolean };
export type BalancePoint = { date: string; balance: number };

/**
 * Saldo total al cierre de cada día entre `from` y `to` (fechas `AAAA-MM-DD`, ambas incluidas):
 * saldos iniciales + lo pagado o recibido hasta ese día. Los pendientes no cuentan y las
 * transferencias entre cuentas propias no cambian el total.
 */
export function balanceSeries(
  accounts: readonly { id: string; openingBalance: number }[],
  entries: readonly Entry[],
  from: string,
  to: string,
): BalancePoint[] {
  const ids = new Set(accounts.map((a) => a.id));
  let balance = accounts.reduce((s, a) => s + a.openingBalance, 0);
  const byDay = new Map<string, number>();
  for (const e of entries) {
    if (!e.paid || !ids.has(e.accountId)) continue;
    const delta = e.type === 'income' ? e.amount : -e.amount;
    if (e.date < from) balance += delta;
    else if (e.date <= to) byDay.set(e.date, (byDay.get(e.date) ?? 0) + delta);
  }
  const out: BalancePoint[] = [];
  const [y, m, d] = from.split('-').map(Number);
  for (let day = new Date(y, m - 1, d); ; day.setDate(day.getDate() + 1)) {
    const iso = localISODate(day);
    if (iso > to) break;
    balance += byDay.get(iso) ?? 0;
    out.push({ date: iso, balance });
  }
  return out;
}

/** Cuánto cambió el saldo en la serie (último − primero) y en qué porcentaje (null si partía de 0 o menos). */
export function seriesChange(series: readonly BalancePoint[]): { amount: number; percent: number | null } {
  if (series.length === 0) return { amount: 0, percent: null };
  const first = series[0].balance;
  const amount = series[series.length - 1].balance - first;
  return { amount, percent: first > 0 ? Math.round((amount / first) * 1000) / 10 : null };
}
