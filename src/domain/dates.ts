// Etiquetas de fecha en español de Colombia. No depende de React Native.

const weekdayDayMonth = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

function parseLocalISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** «Sábado 20 de diciembre». */
export function longDate(d: Date = new Date()): string {
  return capitalize(weekdayDayMonth.format(d).replace(',', ''));
}

/** «Hoy», «Ayer» o «Jueves 17 de diciembre» para una fecha local `YYYY-MM-DD`. */
export function dayLabel(iso: string, today: Date = new Date()): string {
  const diff = Math.round((startOfDay(today) - parseLocalISODate(iso).getTime()) / 86_400_000);
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Ayer';
  return longDate(parseLocalISODate(iso));
}

/** Un mes del calendario. `month` va de 0 (enero) a 11 (diciembre). */
export type YearMonth = { year: number; month: number };

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export function currentYearMonth(today: Date = new Date()): YearMonth {
  return { year: today.getFullYear(), month: today.getMonth() };
}

/** «dic». */
export function monthShort(month: number): string {
  return MONTHS_SHORT[month];
}

/** «diciembre». */
export function monthLong(month: number): string {
  return MONTHS_LONG[month];
}

/** «dic 2026». */
export function yearMonthLabel({ year, month }: YearMonth): string {
  return `${MONTHS_SHORT[month]} ${year}`;
}

export function sameYearMonth(a: YearMonth, b: YearMonth): boolean {
  return a.year === b.year && a.month === b.month;
}

/** ¿`a` es posterior a `b`? */
export function isAfterYearMonth(a: YearMonth, b: YearMonth): boolean {
  return a.year > b.year || (a.year === b.year && a.month > b.month);
}

/** ¿La fecha local `YYYY-MM-DD` cae en ese mes? */
export function isInYearMonth(iso: string, ym: YearMonth): boolean {
  const [y, m] = iso.split('-').map(Number);
  return y === ym.year && m - 1 === ym.month;
}

/** El mes al que pertenece una fecha local `YYYY-MM-DD`. */
export function yearMonthOf(iso: string): YearMonth {
  const [y, m] = iso.split('-').map(Number);
  return { year: y, month: m - 1 };
}

/** Fecha local `YYYY-MM-DD` (no UTC): la que el usuario ve en su calendario. */
export function localISODate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** El mes `delta` meses después (o antes, si es negativo) de `ym`. */
export function shiftMonth(ym: YearMonth, delta: number): YearMonth {
  const total = ym.year * 12 + ym.month + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}
