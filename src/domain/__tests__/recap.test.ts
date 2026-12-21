import { describe, expect, it } from '@jest/globals';

import { recap } from '../recap';

const e = (date: string, type: 'expense' | 'income', amount: number, categoryId = 'c1', paid = true) => ({ date, type, amount, categoryId, paid });

const entries = [
  e('2026-11-03', 'expense', 100000, 'comida'),
  e('2026-11-20', 'income', 1000000),
  e('2026-12-01', 'income', 2000000),
  e('2026-12-02', 'expense', 300000, 'casa'),
  e('2026-12-05', 'expense', 50000, 'comida'),
  e('2026-12-09', 'expense', 150000, 'comida'),
  e('2026-12-10', 'expense', 999999, 'casa', false), // pendiente: no cuenta
  e('2025-06-10', 'expense', 400000, 'casa'),
];

describe('recap mensual', () => {
  it('totales, lo ahorrado, la comparación con el mes anterior y las categorías principales', () => {
    const r = recap(entries, { kind: 'month', year: 2026, month: 11 });
    expect(r).toMatchObject({ income: 2000000, expense: 500000, saved: 1500000, savedRate: 0.75, count: 4, previousExpense: 100000 });
    expect(r.expenseChange).toBeCloseTo(4);
    expect(r.top).toEqual([
      { categoryId: 'casa', amount: 300000, share: 0.6 },
      { categoryId: 'comida', amount: 200000, share: 0.4 },
    ]);
  });

  it('sin gastos el mes anterior no hay comparación', () => {
    expect(recap(entries, { kind: 'month', year: 2026, month: 10 }).expenseChange).toBeNull();
  });
});

describe('recap anual', () => {
  it('suma el año, compara con el anterior y marca el mes de más y de menos gasto', () => {
    const r = recap(entries, { kind: 'year', year: 2026 });
    expect(r).toMatchObject({ income: 3000000, expense: 600000, saved: 2400000, previousExpense: 400000, count: 6 });
    expect(r.expenseChange).toBeCloseTo(0.5);
    expect(r.months?.highest).toEqual({ month: 11, expense: 500000 });
    expect(r.months?.lowest).toEqual({ month: 10, expense: 100000 });
  });
});
