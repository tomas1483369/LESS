import { describe, expect, it } from '@jest/globals';

import { LOCK_GRACE_MS, shouldLock } from '../lock';

describe('shouldLock (decisión 0018)', () => {
  it('desactivado nunca bloquea', () => {
    expect(shouldLock({ enabled: false, event: 'launch' })).toBe(false);
    expect(shouldLock({ enabled: false, event: 'resume', awayMs: 10 * 60_000 })).toBe(false);
  });

  it('activado bloquea al abrir la app', () => {
    expect(shouldLock({ enabled: true, event: 'launch' })).toBe(true);
  });

  it('al volver: no bloquea si estuvo fuera menos de 30 s', () => {
    expect(LOCK_GRACE_MS).toBe(30_000);
    expect(shouldLock({ enabled: true, event: 'resume', awayMs: 10_000 })).toBe(false);
    expect(shouldLock({ enabled: true, event: 'resume', awayMs: 29_999 })).toBe(false);
  });

  it('al volver: bloquea si estuvo fuera 30 s o más', () => {
    expect(shouldLock({ enabled: true, event: 'resume', awayMs: 30_000 })).toBe(true);
    expect(shouldLock({ enabled: true, event: 'resume', awayMs: 5 * 60_000 })).toBe(true);
  });

  it('sin tiempo conocido al volver, bloquea (por seguridad)', () => {
    expect(shouldLock({ enabled: true, event: 'resume', awayMs: undefined })).toBe(true);
  });
});
