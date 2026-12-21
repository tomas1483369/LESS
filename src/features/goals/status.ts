import type { GoalProgress } from '@/domain/goals';

const deadlineFmt = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
const monthFmt = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' });

export function deadlineDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDeadline(iso: string): string {
  return deadlineFmt.format(deadlineDate(iso));
}

/** Una línea que resume cómo va la meta: cumplida, vencida o cuánto apartar por mes. */
export function goalStatusLine(p: GoalProgress, deadline: string | null, money: (v: number) => string): string {
  if (p.done) return '¡Meta cumplida!';
  if (p.overdue && deadline) return `Venció el ${formatDeadline(deadline)}. Faltan ${money(p.remaining)}.`;
  if (deadline && p.perMonth !== null) {
    return `Faltan ${money(p.remaining)}: aparta ${money(p.perMonth)} al mes hasta ${monthFmt.format(deadlineDate(deadline))}.`;
  }
  return `Faltan ${money(p.remaining)}.`;
}
