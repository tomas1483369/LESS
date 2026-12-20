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

/** ¿La fecha local `YYYY-MM-DD` cae en el mes de `today`? */
export function isSameMonth(iso: string, today: Date = new Date()): boolean {
  const d = parseLocalISODate(iso);
  return d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth();
}
