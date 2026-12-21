// Copia de seguridad con SQLCipher (decisión 0017, revisada): la copia es otra base SQLCipher,
// cifrada con la contraseña del usuario. SQLCipher deriva la clave en código nativo
// (PBKDF2-HMAC-SHA512, 256 000 iteraciones por defecto en SQLCipher 4) y autentica cada página.
import type { SQLiteDatabase } from 'expo-sqlite';

import {
  assertBackupPassword,
  BACKUP_FORMAT,
  BACKUP_FORMAT_VERSION,
  BACKUP_TABLES,
  BackupError,
  readBackupMeta,
  sharedColumns,
  sqlStringLiteral,
  type BackupMeta,
} from '@/domain/backup';

export type BackupSummary = BackupMeta & { counts: Record<(typeof BACKUP_TABLES)[number], number> };

const ALIAS = 'less_backup';

/** `file:///data/.../x.less` → ruta del sistema de archivos que entiende SQLite. */
export function fileUriToPath(uri: string): string {
  return decodeURIComponent(uri.replace(/^file:\/\//, ''));
}

function attach(sqlite: SQLiteDatabase, path: string, password: string): void {
  sqlite.execSync(`ATTACH DATABASE ${sqlStringLiteral(path)} AS ${ALIAS} KEY ${sqlStringLiteral(password)}`);
}

function detach(sqlite: SQLiteDatabase): void {
  try {
    sqlite.execSync(`DETACH DATABASE ${ALIAS}`);
  } catch {
    // Si no quedó adjunta, no hay nada que soltar.
  }
}

function columnsOf(sqlite: SQLiteDatabase, schema: 'main' | typeof ALIAS, table: string): string[] {
  return sqlite.getAllSync<{ name: string }>(`PRAGMA ${schema}.table_info(${table})`).map((c) => c.name);
}

/** Lee los metadatos; con una contraseña incorrecta SQLCipher falla al leer («file is not a database»). */
function readSummary(sqlite: SQLiteDatabase): BackupSummary {
  let metaRow: unknown;
  try {
    metaRow = sqlite.getFirstSync(`SELECT * FROM ${ALIAS}.less_backup_meta LIMIT 1`);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/no such table/i.test(msg)) throw new BackupError('not-a-backup', 'El archivo no es una copia de seguridad de LESS');
    throw new BackupError('wrong-password', 'La contraseña no es correcta o el archivo no es una copia de LESS');
  }
  const meta = readBackupMeta(metaRow);
  const counts = {} as BackupSummary['counts'];
  for (const t of BACKUP_TABLES) {
    const exists = sqlite.getFirstSync(`SELECT 1 AS ok FROM ${ALIAS}.sqlite_master WHERE type = 'table' AND name = ?`, [t]);
    counts[t] = exists ? (sqlite.getFirstSync<{ n: number }>(`SELECT count(*) AS n FROM ${ALIAS}.${t}`)?.n ?? 0) : 0;
  }
  return { ...meta, counts };
}

/** Escribe en `path` una copia completa cifrada con `password`. El archivo no debe existir. */
export function exportEncryptedBackup(sqlite: SQLiteDatabase, path: string, password: string, appVersion: string): BackupSummary {
  assertBackupPassword(password);
  attach(sqlite, path, password);
  try {
    sqlite.getFirstSync(`SELECT sqlcipher_export('${ALIAS}')`);
    sqlite.execSync(
      `CREATE TABLE ${ALIAS}.less_backup_meta (format TEXT NOT NULL, version INTEGER NOT NULL, created_at TEXT NOT NULL, app_version TEXT)`,
    );
    sqlite.runSync(`INSERT INTO ${ALIAS}.less_backup_meta VALUES (?, ?, ?, ?)`, [
      BACKUP_FORMAT,
      BACKUP_FORMAT_VERSION,
      new Date().toISOString(),
      appVersion,
    ]);
    return readSummary(sqlite);
  } finally {
    detach(sqlite);
  }
}

/** Abre una copia solo para mostrar su resumen (fecha y conteos), sin tocar los datos. */
export function readBackupSummary(sqlite: SQLiteDatabase, path: string, password: string): BackupSummary {
  attach(sqlite, path, password);
  try {
    return readSummary(sqlite);
  } finally {
    detach(sqlite);
  }
}

/**
 * Reemplaza todos los datos por los de la copia, en una sola transacción: si algo falla,
 * los datos actuales quedan intactos. Solo copia las columnas que existen en los dos lados.
 */
export function restoreEncryptedBackup(sqlite: SQLiteDatabase, path: string, password: string): BackupSummary {
  attach(sqlite, path, password);
  try {
    const summary = readSummary(sqlite);
    sqlite.withTransactionSync(() => {
      for (const t of [...BACKUP_TABLES].reverse()) sqlite.execSync(`DELETE FROM main.${t}`);
      for (const t of BACKUP_TABLES) {
        if (summary.counts[t] === 0) continue;
        const cols = sharedColumns(columnsOf(sqlite, 'main', t), columnsOf(sqlite, ALIAS, t))
          .map((c) => `"${c}"`)
          .join(', ');
        sqlite.execSync(`INSERT INTO main.${t} (${cols}) SELECT ${cols} FROM ${ALIAS}.${t}`);
      }
      // LESS guarda pesos enteros (centavos múltiplos de 100). Un monto con centavos sueltos
      // rompería la app al leerlo: si la copia trae alguno, se cancela todo (rollback).
      const bad = sqlite.getFirstSync<{ n: number }>(
        `SELECT (SELECT count(*) FROM main.movements WHERE amount_minor % 100 <> 0)
              + (SELECT count(*) FROM main.transfers WHERE amount_minor % 100 <> 0)
              + (SELECT count(*) FROM main.accounts WHERE opening_balance_minor % 100 <> 0)
              + (SELECT count(*) FROM main.budgets WHERE amount_minor IS NOT NULL AND amount_minor % 100 <> 0)
              + (SELECT count(*) FROM main.goals WHERE target_minor % 100 <> 0)
              + (SELECT count(*) FROM main.goal_contributions WHERE amount_minor % 100 <> 0)
              + (SELECT count(*) FROM main.wishes WHERE price_minor IS NOT NULL AND price_minor % 100 <> 0) AS n`,
      );
      if ((bad?.n ?? 0) > 0) throw new BackupError('corrupt', 'La copia tiene montos que LESS no puede leer');
    });
    return summary;
  } finally {
    detach(sqlite);
  }
}
