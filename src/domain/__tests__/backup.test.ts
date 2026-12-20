import { describe, expect, it } from '@jest/globals';
import { randomBytes } from '@noble/ciphers/utils.js';

import { BackupError, buildBackup, decryptBackup, encryptBackup, type BackupTables } from '../backup';

const tables: BackupTables = {
  accounts: [{ id: 'n', name: 'Nequi', openingBalanceMinor: 0 }],
  categories: [{ id: 'c', name: 'Comida' }],
  movements: [
    { id: 'm1', amountMinor: 1_500_000, deletedAt: null },
    { id: 'm2', amountMinor: 500_000, deletedAt: '2026-12-20T10:00:00.000Z' },
  ],
  transfers: [],
};

// Pocas iteraciones en las pruebas para que sean rápidas; la app usa muchas más.
const opts = { iterations: 1_000, randomBytes: (n: number) => randomBytes(n) };
const meta = { createdAt: '2026-12-20T18:00:00.000Z', appVersion: '1.0.0' };

describe('buildBackup', () => {
  it('arma el archivo con versión, conteos y checksum', () => {
    const b = buildBackup(tables, meta);
    expect(b.format).toBe('less-backup');
    expect(b.version).toBe(1);
    expect(b.counts).toEqual({ accounts: 1, categories: 1, movements: 2, transfers: 0 });
    expect(b.sha256).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('encryptBackup / decryptBackup (AES-256-GCM + PBKDF2)', () => {
  it('ida y vuelta con la contraseña correcta', async () => {
    const text = await encryptBackup(buildBackup(tables, meta), 'clave segura 123', opts);
    expect(text).not.toContain('Nequi');
    const back = await decryptBackup(text, 'clave segura 123');
    expect(back.tables).toEqual(tables);
    expect(back.createdAt).toBe(meta.createdAt);
  });

  it('una contraseña incorrecta falla como «wrong-password»', async () => {
    const text = await encryptBackup(buildBackup(tables, meta), 'clave segura 123', opts);
    await expect(decryptBackup(text, 'otra clave')).rejects.toMatchObject({ code: 'wrong-password' });
  });

  it('un archivo alterado no se acepta', async () => {
    const text = await encryptBackup(buildBackup(tables, meta), 'clave segura 123', opts);
    const env = JSON.parse(text);
    const last = env.data.slice(-2);
    env.data = env.data.slice(0, -2) + (last === '00' ? '01' : '00');
    await expect(decryptBackup(JSON.stringify(env), 'clave segura 123')).rejects.toBeInstanceOf(BackupError);
  });

  it('un archivo que no es de LESS falla como «not-a-backup»', async () => {
    await expect(decryptBackup('{"hola":1}', 'x')).rejects.toMatchObject({ code: 'not-a-backup' });
    await expect(decryptBackup('no es json', 'x')).rejects.toMatchObject({ code: 'not-a-backup' });
  });

  it('rechaza contraseñas muy cortas al exportar', async () => {
    await expect(encryptBackup(buildBackup(tables, meta), '123', opts)).rejects.toMatchObject({ code: 'weak-password' });
  });
});
