import { useEffect } from 'react';

import { notificationsAllowed, scheduleDailyReminder, scheduleRecapReminders } from './notify';
import { useAlertPrefs } from './prefs';

/** Programa el recordatorio diario y los avisos del resumen al abrir LESS. No dibuja nada. */
export function ReminderScheduler() {
  const { reminder, hour, minute, recap } = useAlertPrefs();
  useEffect(() => {
    void notificationsAllowed()
      .then((allowed) => scheduleDailyReminder(reminder && allowed ? { hour, minute } : null))
      .catch(() => undefined);
  }, [reminder, hour, minute]);
  useEffect(() => {
    void scheduleRecapReminders(recap).catch(() => undefined);
  }, [recap]);
  return null;
}
