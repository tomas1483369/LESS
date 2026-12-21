import { describe, expect, it } from '@jest/globals';

import { expensesByCategory, monthlyFlow, totalsByCategory } from '../stats';

const m = (categoryId: string, amount: number, extra: Partial<{ type: 'expense' | 'income'; paid: boolean; date: string }> = {}) => ({
  categoryId,
  amount,
  type: extra.type ?? ('expense' as const),
  paid: extra.paid ?? true,
  date: extra.date ?? '2026-12-10',
});

const dec = { year: 2026, month: 11 };

describe('expensesByCategory', () => {
  it('suma los gastos pagados del mes por categoría, de mayor a menor, con su porcentaje', () => {
    const r = expensesByCategory([m('comida', 30_000), m('transporte', 10_000), m('comida', 20_000)], dec);
    expect(r.total).toBe(60_000);
    expect(r.rows).toEqual([
      { categoryId: 'comida', amount: 50_000, share: 50_000 / 60_000 },
      { categoryId: 'transporte', amount: 10_000, share: 10_000 / 60_000 },
    ]);
  });

  it('ignora ingresos, pendientes y otros meses', () => {
    const r = expensesByCategory(
      [m('comida', 5_000), m('salario', 900_000, { type: 'income' }), m('casa', 80_000, { paid: false }), m('ropa', 40_000, { date: '2026-11-30' })],
      dec,
    );
    expect(r.total).toBe(5_000);
    expect(r.rows.map((x) => x.categoryId)).toEqual(['comida']);
  });

  it('sin gastos: total 0 y sin filas', () => {
    expect(expensesByCategory([], dec)).toEqual({ total: 0, rows: [] });
  });
});

describe('monthlyFlow (ingresos contra gastos, últimos meses)', () => {
  it('suma ingresos y gastos pagados por mes, del más antiguo al más reciente, incluyendo meses vacíos', () => {
    const r = monthlyFlow(
      [
        m('salario', 1_000_000, { type: 'income', date: '2026-12-01' }),
        m('comida', 200_000, { date: '2026-12-05' }),
        m('comida', 50_000, { date: '2026-10-05' }),
        m('casa', 90_000, { date: '2026-12-06', paid: false }),
      ],
      dec,
      3,
    );
    expect(r).toEqual([
      { month: { year: 2026, month: 9 }, income: 0, expense: 50_000, net: -50_000 },
      { month: { year: 2026, month: 10 }, income: 0, expense: 0, net: 0 },
      { month: { year: 2026, month: 11 }, income: 1_000_000, expense: 200_000, net: 800_000 },
    ]);
  });

  it('cruza el cambio de año', () => {
    const r = monthlyFlow([], { year: 2027, month: 0 }, 2);
    expect(r.map((x) => x.month)).toEqual([
      { year: 2026, month: 11 },
      { year: 2027, month: 0 },
    ]);
  });
});

describe('totalsByCategory (ingresos o gastos)', () => {
  it('suma los ingresos recibidos del mes por categoría', () => {
    const r = totalsByCategory(
      [m('salario', 3_000_000, { type: 'income' }), m('regalos', 100_000, { type: 'income' }), m('comida', 9_000)],
      dec,
      'income',
    );
    expect(r.total).toBe(3_100_000);
    expect(r.rows.map((x) => x.categoryId)).toEqual(['salario', 'regalos']);
  });
});
