import { describe, expect, it } from '@jest/globals';

import { balanceSeries, seriesChange } from '../evolution';

const e = (date: string, type: 'expense' | 'income', amount: number, paid = true, accountId = 'a') => ({
  accountId,
  date,
  type,
  amount,
  paid,
});

describe('balanceSeries (saldo total día a día)', () => {
  const accounts = [
    { id: 'a', openingBalance: 100_000 },
    { id: 'b', openingBalance: 50_000 },
  ];

  it('un punto por día, con el saldo al cierre de cada día', () => {
    const s = balanceSeries(accounts, [e('2026-12-02', 'income', 1_000_000), e('2026-12-03', 'expense', 200_000)], '2026-12-01', '2026-12-04');
    expect(s).toEqual([
      { date: '2026-12-01', balance: 150_000 },
      { date: '2026-12-02', balance: 1_150_000 },
      { date: '2026-12-03', balance: 950_000 },
      { date: '2026-12-04', balance: 950_000 },
    ]);
  });

  it('lo anterior al rango cuenta en el punto de partida; los pendientes no cuentan', () => {
    const s = balanceSeries(
      accounts,
      [e('2026-11-20', 'expense', 30_000), e('2026-12-01', 'expense', 999_000, false)],
      '2026-12-01',
      '2026-12-01',
    );
    expect(s).toEqual([{ date: '2026-12-01', balance: 120_000 }]);
  });

  it('ignora movimientos de cuentas que no están (archivadas)', () => {
    const s = balanceSeries(accounts, [e('2026-12-01', 'income', 5_000, true, 'zzz')], '2026-12-01', '2026-12-01');
    expect(s[0].balance).toBe(150_000);
  });

  it('cruza meses y años', () => {
    const s = balanceSeries(accounts, [], '2026-12-30', '2027-01-02');
    expect(s.map((p) => p.date)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
  });
});

describe('seriesChange', () => {
  it('diferencia y porcentaje entre el primer y el último punto', () => {
    expect(seriesChange([{ date: 'x', balance: 200 }, { date: 'y', balance: 250 }])).toEqual({ amount: 50, percent: 25 });
    expect(seriesChange([{ date: 'x', balance: 0 }, { date: 'y', balance: 10 }])).toEqual({ amount: 10, percent: null });
    expect(seriesChange([])).toEqual({ amount: 0, percent: null });
  });
});
