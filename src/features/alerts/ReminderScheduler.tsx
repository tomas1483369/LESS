import { useEffect } from 'react';

import { notificationsAllowed, scheduleDailyReminder } from './notify';
import { useAlertPrefs } from './prefs';

/** Programa el recordatorio diario al abrir LESS (no solo al entrar a Alertas). No dibuja nada. */
export function ReminderScheduler() {
  const { reminder, hour, minute } = useAlertPrefs();
  useEffect(() => {
    void notificationsAllowed()
      .then((allowed) => scheduleDailyReminder(reminder && allowed ? { hour, minute } : null))
      .catch(() => undefined);
  }, [reminder, hour, minute]);
  return null;
}
