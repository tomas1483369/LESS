import { describe, expect, it } from '@jest/globals';

import { goalProgress, goalSaved } from '../goals';

describe('goalSaved', () => {
  it('suma aportes y resta retiros, sin bajar de 0', () => {
    expect(goalSaved([{ amount: 200_000 }, { amount: 150_000 }, { amount: -50_000 }])).toBe(300_000);
    expect(goalSaved([{ amount: -10_000 }])).toBe(0);
    expect(goalSaved([])).toBe(0);
  });
});

describe('goalProgress', () => {
  const today = new Date(2026, 11, 21);

  it('lleva, falta y porcentaje', () => {
    const p = goalProgress(3_000_000, 750_000, null, today);
    expect(p).toMatchObject({ saved: 750_000, remaining: 2_250_000, percent: 25, done: false, monthsLeft: null, perMonth: null });
  });

  it('con fecha: meses que quedan (incluido el actual) y cuánto apartar por mes, redondeado a mil hacia arriba', () => {
    // Del 21 de dic al 30 de jun: dic, ene, feb, mar, abr, may, jun = 7 meses.
    const p = goalProgress(3_000_000, 750_000, '2027-06-30', today);
    expect(p.monthsLeft).toBe(7);
    expect(p.perMonth).toBe(322_000); // 2.250.000 / 7 = 321.428,6 → 322.000
  });

  it('fecha ya pasada sin cumplirla: vencida, sin cuota mensual', () => {
    const p = goalProgress(1_000_000, 100_000, '2026-11-30', today);
    expect(p).toMatchObject({ overdue: true, monthsLeft: 0, perMonth: null });
  });

  it('cumplida: 100 %, nada pendiente', () => {
    const p = goalProgress(1_000_000, 1_200_000, '2027-01-31', today);
    expect(p).toMatchObject({ done: true, percent: 100, remaining: 0, perMonth: null, overdue: false });
  });
});
