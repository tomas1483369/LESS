import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'less.db';

// El esquema se pasa a drizzle() cuando existan las tablas reales (src/db/schema.ts).
export type Database = ExpoSQLiteDatabase;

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

  return { sqlite, db: drizzle(sqlite), cipherVersion: row.cipher_version };
}
