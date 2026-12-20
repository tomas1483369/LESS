import { describe, expect, it } from '@jest/globals';

import type { Movement, Transfer } from '@/features/data/types';

import { buildFeed } from '../feed';

const m = (id: string, date: string, time: string): Movement => ({
  id,
  type: 'expense',
  amount: 1_000,
  accountId: 'n',
  categoryId: 'c',
  name: '',
  note: '',
  paid: true,
  date,
  time,
});
const t = (id: string, date: string, time: string): Transfer => ({ id, fromAccountId: 'b', toAccountId: 'n', amount: 5_000, note: '', date, time });

describe('buildFeed (movimientos y transferencias en una sola lista)', () => {
  it('mezcla por fecha y hora, del más reciente al más antiguo', () => {
    const feed = buildFeed([m('m1', '2026-12-20', '08:00'), m('m2', '2026-12-19', '23:00')], [t('t1', '2026-12-20', '09:00')]);
    expect(feed.map((e) => e.id)).toEqual(['t1', 'm1', 'm2']);
    expect(feed[0].kind).toBe('transfer');
  });

  it('filtra por mes y limita la cantidad', () => {
    const feed = buildFeed([m('m1', '2026-12-20', '08:00'), m('m2', '2026-11-30', '10:00')], [t('t1', '2026-12-01', '09:00')], {
      month: { year: 2026, month: 11 },
      limit: 1,
    });
    expect(feed.map((e) => e.id)).toEqual(['m1']);
  });
});
