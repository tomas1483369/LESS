// Vibración suave (Identidad visual §6: respuestas inmediatas). Sin el módulo nativo no hace nada.
type HapticsModule = typeof import('expo-haptics');

let H: HapticsModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  H = require('expo-haptics') as HapticsModule;
} catch {
  H = null;
}

/** Un toque leve: cambiar de mes, elegir algo. */
export function hapticTap(): void {
  H?.selectionAsync().catch(() => undefined);
}

/** Confirmación: guardar. */
export function hapticSuccess(): void {
  H?.notificationAsync(H.NotificationFeedbackType.Success).catch(() => undefined);
}

/** Aviso: borrar o algo que no se pudo. */
export function hapticWarning(): void {
  H?.notificationAsync(H.NotificationFeedbackType.Warning).catch(() => undefined);
}
