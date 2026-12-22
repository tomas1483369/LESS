import { describe, expect, it } from '@jest/globals';

import { assertBackupPassword, BackupError, readBackupMeta, sharedColumns, sqlStringLiteral } from '../backup';

describe('sqlStringLiteral', () => {
  it('escapa comillas simples', () => {
    expect(sqlStringLiteral("clave'con'comillas")).toBe("'clave''con''comillas'");
    expect(sqlStringLiteral('normal')).toBe("'normal'");
  });

  it('rechaza el carácter nulo', () => {
    expect(() => sqlStringLiteral('a\u0000b')).toThrow();
  });
});

describe('assertBackupPassword', () => {
  it('pide al menos 8 caracteres', () => {
    expect(() => assertBackupPassword('1234567')).toThrow(BackupError);
    expect(() => assertBackupPassword('12345678')).not.toThrow();
  });
});

describe('readBackupMeta', () => {
  const row = { format: 'less-backup', version: 2, created_at: '2026-12-20T18:00:00.000Z', app_version: '1.0.0' };

  it('lee los metadatos de una copia de LESS', () => {
    expect(readBackupMeta(row)).toEqual({ createdAt: row.created_at, appVersion: '1.0.0' });
  });

  it('sin metadatos no es una copia de LESS', () => {
    expect(() => readBackupMeta(null)).toThrow(expect.objectContaining({ code: 'not-a-backup' }));
    expect(() => readBackupMeta({ ...row, format: 'otra-app' })).toThrow(expect.objectContaining({ code: 'not-a-backup' }));
  });

  it('una versión más nueva no se puede restaurar', () => {
    expect(() => readBackupMeta({ ...row, version: 99 })).toThrow(expect.objectContaining({ code: 'unsupported-version' }));
  });
});

describe('sharedColumns', () => {
  it('copia solo las columnas que existen en los dos lados', () => {
    expect(sharedColumns(['id', 'name', 'card_art'], ['id', 'name', 'old_col'])).toEqual(['id', 'name']);
  });
});
