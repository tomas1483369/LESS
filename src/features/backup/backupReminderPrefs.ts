import { createMMKV, useMMKVString } from 'react-native-mmkv';

import { BACKUP_EVERY_DAYS, backupReminder } from '@/domain/backupReminder';
import { scheduleBackupReminder } from '@/features/alerts/notify';

// Fechas del recordatorio de copia (preferencias de interfaz en MMKV, no datos financieros).
const LAST = 'backup.lastAt';
const FIRST_SEEN = 'backup.firstSeenAt';
const SNOOZE = 'backup.snoozeUntil';
const DAY = 86_400_000;
const SNOOZE_DAYS = 14;

/** Anota el primer día de uso (una sola vez) y deja programado el aviso del sistema. */
export function initBackupReminder(): void {
  const kv = createMMKV();
  if (!kv.getString(FIRST_SEEN)) kv.set(FIRST_SEEN, new Date().toISOString());
  const last = kv.getString(LAST);
  if (last) void scheduleBackupReminder(new Date(new Date(last).getTime() + BACKUP_EVERY_DAYS * DAY)).catch(() => undefined);
}

/** Tras exportar bien: la próxima copia se pide en 3 meses. */
export function markBackupDone(now: Date = new Date()): void {
  const kv = createMMKV();
  kv.set(LAST, now.toISOString());
  kv.remove(SNOOZE);
  void scheduleBackupReminder(new Date(now.getTime() + BACKUP_EVERY_DAYS * DAY)).catch(() => undefined);
}

export function useBackupReminder(): { due: boolean; daysSince: number | null; snooze: () => void } {
  const [lastAt] = useMMKVString(LAST);
  const [firstSeenAt] = useMMKVString(FIRST_SEEN);
  const [snoozeUntil, setSnoozeUntil] = useMMKVString(SNOOZE);
  const state = backupReminder({ lastAt: lastAt ?? null, firstSeenAt: firstSeenAt ?? null, snoozeUntil: snoozeUntil ?? null });
  return { ...state, snooze: () => setSnoozeUntil(new Date(Date.now() + SNOOZE_DAYS * DAY).toISOString()) };
}
