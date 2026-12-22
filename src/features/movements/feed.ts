// Movimientos y transferencias en una sola lista, para el Inicio y Movimientos (decisión 0016).
import { isInYearMonth, type YearMonth } from '@/domain/dates';
import type { Movement, Transfer } from '@/features/data/types';

export type FeedEntry =
  | { kind: 'movement'; id: string; date: string; time: string; m: Movement }
  | { kind: 'transfer'; id: string; date: string; time: string; t: Transfer };

/** Del más reciente al más antiguo (fecha y luego hora). Opcional: solo un mes y un máximo de filas. */
export function buildFeed(
  movements: readonly Movement[],
  transfers: readonly Transfer[],
  options: { month?: YearMonth; limit?: number } = {},
): FeedEntry[] {
  const { month, limit } = options;
  const entries: FeedEntry[] = [
    ...movements.map((m) => ({ kind: 'movement' as const, id: m.id, date: m.date, time: m.time, m })),
    ...transfers.map((t) => ({ kind: 'transfer' as const, id: t.id, date: t.date, time: t.time, t })),
  ].filter((e) => !month || isInYearMonth(e.date, month));
  entries.sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  return limit === undefined ? entries : entries.slice(0, limit);
}
