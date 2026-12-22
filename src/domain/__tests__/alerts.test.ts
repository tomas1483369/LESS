import { describe, expect, it } from '@jest/globals';

import { bigExpense, budgetCrossing, spendingPace } from '../alerts';

describe('budgetCrossing', () => {
  it('avisa al cruzar el 80 % y al pasarse, solo en el momento de cruzar', () => {
    expect(budgetCrossing(500_000, 300_000, 410_000)).toBe('near');
    expect(budgetCrossing(500_000, 410_000, 450_000)).toBeNull(); // ya estaba sobre el 80 %
    expect(budgetCrossing(500_000, 450_000, 520_000)).toBe('over');
    expect(budgetCrossing(500_000, 100_000, 600_000)).toBe('over'); // salta directo
    expect(budgetCrossing(500_000, 520_000, 600_000)).toBeNull(); // ya estaba pasado
    expect(budgetCrossing(null, 0, 900_000)).toBeNull(); // sin límite
  });
});

const exp = (date: string, amount: number, paid = true) => ({ date, amount, paid, type: 'expense' as const, categoryId: 'c' });

describe('spendingPace', () => {
  const today = new Date(2026, 11, 15); // 15 de diciembre
  const history = [
    // Cada mes anterior, $400.000 hasta el día 15 (y más después, que no cuenta).
    exp('2026-09-10', 400_000),
    exp('2026-09-20', 900_000),
    exp('2026-10-05', 400_000),
    exp('2026-11-14', 400_000),
  ];

  it('avisa si el mes va más del 30 % por encima de lo normal a esta altura', () => {
    const r = spendingPace([...history, exp('2026-12-03', 600_000)], today);
    expect(r).toEqual({ soFar: 600_000, typical: 400_000, ratio: 1.5 });
  });

  it('no avisa si va normal, si no hay historia o si la diferencia es pequeña', () => {
    expect(spendingPace([...history, exp('2026-12-03', 450_000)], today)).toBeNull();
    expect(spendingPace([exp('2026-12-03', 600_000)], today)).toBeNull();
    expect(spendingPace([exp('2026-11-02', 10_000), exp('2026-12-02', 30_000)], today)).toBeNull(); // menos de $50.000 de diferencia
  });

  it('los pendientes no cuentan', () => {
    expect(spendingPace([...history, exp('2026-12-03', 600_000, false)], today)).toBeNull();
  });
});

describe('bigExpense', () => {
  const past = [20_000, 25_000, 30_000, 22_000, 28_000]; // mediana 25.000

  it('avisa si supera 3 veces lo habitual en la categoría (y al menos $50.000)', () => {
    expect(bigExpense(90_000, past)).toEqual({ typical: 25_000, times: 3.6 });
    expect(bigExpense(70_000, past)).toBeNull(); // 2,8 veces
  });

  it('necesita al menos 5 gastos previos y un mínimo de $50.000', () => {
    expect(bigExpense(500_000, [20_000, 30_000])).toBeNull();
    expect(bigExpense(40_000, [5_000, 6_000, 7_000, 8_000, 9_000])).toBeNull();
  });
});
