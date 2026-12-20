// Copia de seguridad cifrada de LESS (decisión 0017). No depende de React Native:
// el azar seguro se inyecta (`randomBytes`), para poder probarlo con Node.
import { gcm } from '@noble/ciphers/aes.js';
import { bytesToHex, bytesToUtf8, hexToBytes, utf8ToBytes } from '@noble/ciphers/utils.js';
import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';

export type BackupTables = {
  accounts: unknown[];
  categories: unknown[];
  movements: unknown[];
  transfers: unknown[];
};

export type BackupFile = {
  format: 'less-backup';
  version: 1;
  createdAt: string;
  appVersion: string;
  counts: Record<keyof BackupTables, number>;
  /** SHA-256 de `tables` serializadas: se verifica antes de restaurar. */
  sha256: string;
  tables: BackupTables;
};

type Envelope = {
  format: 'less-backup-encrypted';
  version: 1;
  kdf: { name: 'PBKDF2-SHA256'; iterations: number; salt: string };
  cipher: { name: 'AES-256-GCM'; nonce: string };
  /** Hex del texto cifrado (incluye la etiqueta de autenticación de GCM). */
  data: string;
};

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
/** Iteraciones por defecto de PBKDF2; quedan escritas en el archivo. */
export const DEFAULT_ITERATIONS = 200_000;

const TABLE_KEYS: (keyof BackupTables)[] = ['accounts', 'categories', 'movements', 'transfers'];

function checksum(tables: BackupTables): string {
  return bytesToHex(sha256(utf8ToBytes(JSON.stringify(tables))));
}

export function buildBackup(tables: BackupTables, meta: { createdAt: string; appVersion: string }): BackupFile {
  return {
    format: 'less-backup',
    version: 1,
    createdAt: meta.createdAt,
    appVersion: meta.appVersion,
    counts: {
      accounts: tables.accounts.length,
      categories: tables.categories.length,
      movements: tables.movements.length,
      transfers: tables.transfers.length,
    },
    sha256: checksum(tables),
    tables,
  };
}

async function deriveKey(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  return pbkdf2Async(sha256, utf8ToBytes(password.normalize('NFC')), salt, { c: iterations, dkLen: 32 });
}

export async function encryptBackup(
  file: BackupFile,
  password: string,
  opts: { randomBytes: (n: number) => Uint8Array; iterations?: number },
): Promise<string> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new BackupError('weak-password', `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`);
  }
  const iterations = opts.iterations ?? DEFAULT_ITERATIONS;
  const salt = opts.randomBytes(16);
  const nonce = opts.randomBytes(12);
  const key = await deriveKey(password, salt, iterations);
  const data = gcm(key, nonce).encrypt(utf8ToBytes(JSON.stringify(file)));
  const envelope: Envelope = {
    format: 'less-backup-encrypted',
    version: 1,
    kdf: { name: 'PBKDF2-SHA256', iterations, salt: bytesToHex(salt) },
    cipher: { name: 'AES-256-GCM', nonce: bytesToHex(nonce) },
    data: bytesToHex(data),
  };
  return JSON.stringify(envelope);
}

function parseEnvelope(text: string): Envelope {
  let env: unknown;
  try {
    env = JSON.parse(text);
  } catch {
    throw new BackupError('not-a-backup', 'El archivo no es una copia de seguridad de LESS');
  }
  const e = env as Partial<Envelope> | null;
  if (!e || e.format !== 'less-backup-encrypted') {
    throw new BackupError('not-a-backup', 'El archivo no es una copia de seguridad de LESS');
  }
  if (e.version !== 1 || e.kdf?.name !== 'PBKDF2-SHA256' || e.cipher?.name !== 'AES-256-GCM') {
    throw new BackupError('unsupported-version', 'Esta copia es de una versión de LESS más nueva');
  }
  if (typeof e.data !== 'string' || typeof e.kdf.salt !== 'string' || typeof e.cipher.nonce !== 'string') {
    throw new BackupError('corrupt', 'El archivo está dañado');
  }
  return e as Envelope;
}

/** Descifra y valida. Falla con `BackupError` si la contraseña no es la correcta o el archivo está alterado. */
export async function decryptBackup(text: string, password: string): Promise<BackupFile> {
  const env = parseEnvelope(text);
  let plain: Uint8Array;
  try {
    const key = await deriveKey(password, hexToBytes(env.kdf.salt), env.kdf.iterations);
    plain = gcm(key, hexToBytes(env.cipher.nonce)).decrypt(hexToBytes(env.data));
  } catch {
    // GCM no distingue «contraseña incorrecta» de «archivo alterado»: la causa más probable es la contraseña.
    throw new BackupError('wrong-password', 'La contraseña no es correcta o el archivo fue modificado');
  }
  let file: BackupFile;
  try {
    file = JSON.parse(bytesToUtf8(plain)) as BackupFile;
  } catch {
    throw new BackupError('corrupt', 'El archivo está dañado');
  }
  if (file.format !== 'less-backup' || file.version !== 1 || !file.tables || TABLE_KEYS.some((k) => !Array.isArray(file.tables[k]))) {
    throw new BackupError('corrupt', 'El archivo está dañado');
  }
  if (checksum(file.tables) !== file.sha256) {
    throw new BackupError('corrupt', 'El contenido no coincide con su verificación');
  }
  return file;
}
