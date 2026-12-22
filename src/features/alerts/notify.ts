// Notificaciones locales (decisión 0025): las programa el propio teléfono; nada sale a un servidor.
import { Platform } from 'react-native';

type NotificationsModule = typeof import('expo-notifications');

// El módulo es nativo: una versión instalada sin él (las anteriores a la compilación que lo trae)
// no debe cerrarse al cargar este archivo. Si no está, las alertas quedan desactivadas.
let N: NotificationsModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  N = require('expo-notifications') as NotificationsModule;
} catch {
  N = null;
}

const CHANNEL = 'alertas';
const REMINDER_ID = 'recordatorio-diario';

/** Si esta versión de LESS trae el módulo de notificaciones. */
export const notificationsAvailable = N !== null;

/** Muestra los avisos también con LESS abierta (como un banner arriba). */
export function setupNotificationHandler(): void {
  N?.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

async function ensureChannel(): Promise<void> {
  if (!N || Platform.OS !== 'android') return;
  await N.setNotificationChannelAsync(CHANNEL, { name: 'Alertas de gasto', importance: N.AndroidImportance.HIGH });
}

export async function notificationsAllowed(): Promise<boolean> {
  if (!N) return false;
  return (await N.getPermissionsAsync()).granted;
}

/** Pide permiso (en Android 13+ el aviso del sistema solo aparece si ya existe un canal). */
export async function askNotificationPermission(): Promise<boolean> {
  if (!N) return false;
  await ensureChannel();
  return (await N.requestPermissionsAsync()).granted;
}

/** Muestra una notificación ya mismo. Devuelve false si no hay permiso o módulo. */
export async function notifyNow(title: string, body: string): Promise<boolean> {
  if (!N || !(await notificationsAllowed())) return false;
  await ensureChannel();
  await N.scheduleNotificationAsync({ content: { title, body }, trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null });
  return true;
}

/** Programa (o quita, con null) el recordatorio diario a la hora dada. */
export async function scheduleDailyReminder(time: { hour: number; minute: number } | null): Promise<void> {
  if (!N) return;
  await N.cancelScheduledNotificationAsync(REMINDER_ID).catch(() => undefined);
  if (!time || !(await notificationsAllowed())) return;
  await ensureChannel();
  await N.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: { title: '¿Registraste tus gastos de hoy?', body: 'Anótalos ahora y tu saldo queda al día.' },
    trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: time.hour, minute: time.minute, channelId: CHANNEL },
  });
}

const BACKUP_REMINDER_ID = 'recordatorio-copia';

/** Programa (o quita, con null) un único aviso de «haz tu copia de seguridad» en la fecha dada. */
export async function scheduleBackupReminder(at: Date | null): Promise<void> {
  if (!N) return;
  await N.cancelScheduledNotificationAsync(BACKUP_REMINDER_ID).catch(() => undefined);
  if (!at || at.getTime() <= Date.now() || !(await notificationsAllowed())) return;
  await ensureChannel();
  await N.scheduleNotificationAsync({
    identifier: BACKUP_REMINDER_ID,
    content: {
      title: 'Es hora de una copia de seguridad',
      body: 'Tus datos solo viven en este teléfono. Exporta una copia y guárdala en Drive.',
    },
    trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL },
  });
}

/** Avisos fijos del resumen: el día 1 de cada mes y el 1 de enero (el del año). Se reprograman igual cada vez. */
export async function scheduleRecapReminders(enabled: boolean): Promise<void> {
  if (!N) return;
  await N.cancelScheduledNotificationAsync('resumen-mensual').catch(() => undefined);
  await N.cancelScheduledNotificationAsync('resumen-anual').catch(() => undefined);
  if (!enabled || !(await notificationsAllowed())) return;
  await ensureChannel();
  await N.scheduleNotificationAsync({
    identifier: 'resumen-mensual',
    content: { title: 'Tu resumen del mes está listo', body: 'Mira cuánto entró, cuánto salió y en qué se te fue.' },
    trigger: { type: N.SchedulableTriggerInputTypes.MONTHLY, day: 1, hour: 9, minute: 0, channelId: CHANNEL },
  });
  await N.scheduleNotificationAsync({
    identifier: 'resumen-anual',
    content: { title: 'Tu año en LESS', body: 'Ya está tu resumen del año: lo que ahorraste y en qué se fue.' },
    trigger: { type: N.SchedulableTriggerInputTypes.YEARLY, month: 0, day: 1, hour: 11, minute: 0, channelId: CHANNEL },
  });
}
