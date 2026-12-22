import { describe, expect, it } from '@jest/globals';

import { budgetOverview, limitFor, monthKey } from '../budgets';

const dec = { year: 2026, month: 11 };
const nov = { year: 2026, month: 10 };
const jan = { year: 2027, month: 0 };

describe('monthKey', () => {
  it('da AAAA-MM con el mes en base 1', () => {
    expect(monthKey(dec)).toBe('2026-12');
    expect(monthKey(jan)).toBe('2027-01');
  });
});

describe('limitFor (límite vigente)', () => {
  const budgets = [
    { categoryId: 'mercado', fromMonth: '2026-11', amount: 500_000 },
    { categoryId: 'mercado', fromMonth: '2027-01', amount: 600_000 },
    { categoryId: 'ropa', fromMonth: '2026-12', amount: null },
    { categoryId: 'ropa', fromMonth: '2026-10', amount: 200_000 },
  ];

  it('usa el valor más reciente que rige desde ese mes o antes', () => {
    expect(limitFor(budgets, 'mercado', nov)).toBe(500_000);
    expect(limitFor(budgets, 'mercado', dec)).toBe(500_000);
    expect(limitFor(budgets, 'mercado', jan)).toBe(600_000);
  });

  it('antes del primer límite, o con «sin límite», no hay límite', () => {
    expect(limitFor(budgets, 'mercado', { year: 2026, month: 9 })).toBeNull();
    expect(limitFor(budgets, 'ropa', nov)).toBe(200_000);
    expect(limitFor(budgets, 'ropa', dec)).toBeNull();
    expect(limitFor(budgets, 'otra', dec)).toBeNull();
  });
});

describe('budgetOverview', () => {
  const m = (categoryId: string, amount: number, paid = true, date = '2026-12-10') => ({
    categoryId,
    amount,
    paid,
    type: 'expense' as const,
    date,
  });
  const budgets = [
    { categoryId: 'mercado', fromMonth: '2026-12', amount: 500_000 },
    { categoryId: 'casa', fromMonth: '2026-12', amount: 1_000_000 },
  ];
  const movements = [
    m('mercado', 300_000),
    m('mercado', 100_000, false),
    m('casa', 1_200_000),
    m('comida', 50_000),
    m('comida', 10_000, true, '2026-11-30'),
    { categoryId: 'salario', amount: 3_000_000, paid: true, type: 'income' as const, date: '2026-12-01' },
  ];

  const o = budgetOverview(movements, budgets, dec);

  it('por categoría: pagado, pendiente, disponible y si se pasó; con límite primero', () => {
    expect(o.rows).toEqual([
      { categoryId: 'casa', limit: 1_000_000, paid: 1_200_000, pending: 0, available: -200_000, over: true },
      { categoryId: 'mercado', limit: 500_000, paid: 300_000, pending: 100_000, available: 100_000, over: false },
      { categoryId: 'comida', limit: null, paid: 50_000, pending: 0, available: null, over: false },
    ]);
  });

  it('total: suma de límites y de lo gastado en categorías con límite', () => {
    expect(o.total).toEqual({ limit: 1_500_000, paid: 1_500_000, pending: 100_000, available: -100_000, over: true });
  });

  it('una categoría con límite y sin gastos aparece con 0', () => {
    const r = budgetOverview([], budgets, dec);
    expect(r.rows.map((x) => [x.categoryId, x.paid, x.available])).toEqual([
      ['casa', 0, 1_000_000],
      ['mercado', 0, 500_000],
    ]);
  });
});
