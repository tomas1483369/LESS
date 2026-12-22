// Recordatorio de copia de seguridad (los datos solo viven en el teléfono). No depende de React Native.

export const BACKUP_EVERY_DAYS = 90;
const FIRST_REMINDER_AFTER_DAYS = 14;
const DAY = 86_400_000;

type State = { lastAt: string | null; firstSeenAt: string | null; snoozeUntil: string | null };

/** Si toca recordar la copia, y hace cuántos días fue la última (null si nunca). */
export function backupReminder(s: State, now: Date = new Date()): { due: boolean; daysSince: number | null } {
  const daysSince = s.lastAt ? Math.floor((now.getTime() - new Date(s.lastAt).getTime()) / DAY) : null;
  if (s.snoozeUntil && new Date(s.snoozeUntil).getTime() > now.getTime()) return { due: false, daysSince };
  if (daysSince !== null) return { due: daysSince >= BACKUP_EVERY_DAYS, daysSince };
  if (!s.firstSeenAt) return { due: false, daysSince };
  const used = Math.floor((now.getTime() - new Date(s.firstSeenAt).getTime()) / DAY);
  return { due: used >= FIRST_REMINDER_AFTER_DAYS, daysSince };
}
