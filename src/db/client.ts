import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import * as schema from './schema';

export const DATABASE_NAME = 'less.db';

export type Database = ExpoSQLiteDatabase<typeof schema>;

export type OpenedDatabase = {
  sqlite: SQLiteDatabase;
  db: Database;
  cipherVersion: string;
};

/**
 * Abre la base de datos cifrada. Lanza un error si SQLCipher no está activo:
 * sin SQLCipher, `PRAGMA key` se ignora en silencio y los datos quedarían en claro.
 */
export function openEncryptedDatabase(hexKey: string): OpenedDatabase {
  if (!/^[0-9a-f]{64}$/.test(hexKey)) throw new Error('Clave de base de datos inválida');

  const sqlite = openDatabaseSync(DATABASE_NAME, { enableChangeListener: true });
  // La clave debe ir justo después de abrir y antes de cualquier otra sentencia.
  sqlite.execSync(`PRAGMA key = "x'${hexKey}'"`);

  const row = sqlite.getFirstSync<{ cipher_version: string }>('PRAGMA cipher_version');
  if (!row?.cipher_version) {
    sqlite.closeSync();
    throw new Error('SQLCipher no está activo en esta compilación: la base de datos no se abre sin cifrado');
  }

  // SQLite no exige las claves foráneas si no se activan en cada conexión.
  sqlite.execSync('PRAGMA foreign_keys = ON');

  return { sqlite, db: drizzle(sqlite, { schema }), cipherVersion: row.cipher_version };
}
