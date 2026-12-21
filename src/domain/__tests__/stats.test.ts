import { describe, expect, it } from '@jest/globals';

import { expensesByCategory } from '../stats';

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
