// Reglas de la copia de seguridad de LESS (decisión 0017, revisada): la copia es una base
// SQLCipher cifrada con la contraseña del usuario. Aquí solo hay lógica pura, sin React Native.

export type BackupErrorCode = 'not-a-backup' | 'unsupported-version' | 'wrong-password' | 'corrupt' | 'weak-password';

export class BackupError extends Error {
  constructor(
    public readonly code: BackupErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'BackupError';
  }
}

export const MIN_PASSWORD_LENGTH = 8;
/** Versión del formato de la copia; se guarda en la tabla de metadatos. */
export const BACKUP_FORMAT_VERSION = 2;
export const BACKUP_FORMAT = 'less-backup';

/** Tablas de datos que se copian y se restauran, en orden de inserción (las referenciadas primero). */
export const BACKUP_TABLES = ['categories', 'accounts', 'movements', 'transfers', 'budgets', 'goals', 'goal_contributions', 'wishes'] as const;

export function assertBackupPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new BackupError('weak-password', `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`);
  }
}

/**
 * Texto como literal SQL entre comillas simples. Se usa para `ATTACH … KEY`, que no acepta
 * parámetros; las comillas se duplican y se rechaza el carácter nulo.
 */
export function sqlStringLiteral(value: string): string {
  if (value.includes('\u0000')) throw new BackupError('corrupt', 'Texto no válido');
  return `'${value.replace(/'/g, "''")}'`;
}

export type BackupMeta = { createdAt: string; appVersion: string };

/** Valida la fila de metadatos de una copia. */
export function readBackupMeta(row: unknown): BackupMeta {
  const r = row as { format?: unknown; version?: unknown; created_at?: unknown; app_version?: unknown } | null;
  if (!r || r.format !== BACKUP_FORMAT || typeof r.created_at !== 'string') {
    throw new BackupError('not-a-backup', 'El archivo no es una copia de seguridad de LESS');
  }
  if (typeof r.version !== 'number' || r.version > BACKUP_FORMAT_VERSION) {
    throw new BackupError('unsupported-version', 'Esta copia es de una versión de LESS más nueva');
  }
  return { createdAt: r.created_at, appVersion: typeof r.app_version === 'string' ? r.app_version : 'desconocida' };
}

/** Columnas presentes en la tabla de la copia y en la de este teléfono (por si el esquema cambió entre versiones). */
export function sharedColumns(current: readonly string[], backup: readonly string[]): string[] {
  const inBackup = new Set(backup);
  return current.filter((c) => inBackup.has(c));
}
