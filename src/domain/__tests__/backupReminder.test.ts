import { describe, expect, it } from '@jest/globals';

import { backupReminder } from '../backupReminder';

const now = new Date('2027-04-10T12:00:00Z');

describe('backupReminder', () => {
  it('pide copia cuando pasaron 90 días o más desde la última', () => {
    expect(backupReminder({ lastAt: '2027-01-10T12:00:00Z', firstSeenAt: '2026-12-01T00:00:00Z', snoozeUntil: null }, now)).toEqual({
      due: true,
      daysSince: 90,
    });
    expect(backupReminder({ lastAt: '2027-02-10T12:00:00Z', firstSeenAt: '2026-12-01T00:00:00Z', snoozeUntil: null }, now).due).toBe(false);
  });

  it('sin ninguna copia: a los 14 días de empezar a usar LESS', () => {
    expect(backupReminder({ lastAt: null, firstSeenAt: '2027-03-20T00:00:00Z', snoozeUntil: null }, now)).toEqual({ due: true, daysSince: null });
    expect(backupReminder({ lastAt: null, firstSeenAt: '2027-04-01T00:00:00Z', snoozeUntil: null }, now).due).toBe(false);
    expect(backupReminder({ lastAt: null, firstSeenAt: null, snoozeUntil: null }, now).due).toBe(false);
  });

  it('«Más tarde» lo pospone hasta la fecha indicada', () => {
    expect(backupReminder({ lastAt: null, firstSeenAt: '2027-01-01T00:00:00Z', snoozeUntil: '2027-04-15T00:00:00Z' }, now).due).toBe(false);
    expect(backupReminder({ lastAt: null, firstSeenAt: '2027-01-01T00:00:00Z', snoozeUntil: '2027-04-01T00:00:00Z' }, now).due).toBe(true);
  });
});
