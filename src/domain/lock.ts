// Cuándo pedir la huella o el PIN (decisión 0018). No depende de React Native.

/** Cambios rápidos de app (menos de 30 s fuera) no vuelven a bloquear. */
export const LOCK_GRACE_MS = 30_000;

type LockCheck =
  | { enabled: boolean; event: 'launch' }
  | { enabled: boolean; event: 'resume'; awayMs: number | undefined };

export function shouldLock(check: LockCheck): boolean {
  if (!check.enabled) return false;
  if (check.event === 'launch') return true;
  // Sin un tiempo confiable, se bloquea: es más seguro.
  return check.awayMs === undefined || check.awayMs >= LOCK_GRACE_MS;
}
