import { describe, expect, it } from '@jest/globals';

import type { Category } from '@/features/data/types';

import { SAMPLE_NOTE, sampleMovements } from '../sampleData';

const cat = (id: string, name: string, type: 'expense' | 'income'): Category => ({
  id,
  name,
  icon: 'circle',
  tone: 'pizarra',
  type,
  isFavorite: false,
});

const categories = [
  cat('sal', 'Salario', 'income'),
  cat('casa', 'Casa', 'expense'),
  cat('com', 'Comida', 'expense'),
  cat('tra', 'Transporte', 'expense'),
];
const today = new Date(2026, 11, 21);

describe('sampleMovements', () => {
  const ms = sampleMovements(categories, ['nequi', 'banco'], today);

  it('cubre los últimos 6 meses sin pasar de hoy', () => {
    const months = new Set(ms.map((m) => m.date.slice(0, 7)));
    expect([...months].sort()).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
    expect(ms.every((m) => m.date <= '2026-12-21')).toBe(true);
  });

  it('solo usa categorías y cuentas existentes, en miles, marcados como ejemplo', () => {
    const ids = new Set(categories.map((c) => c.id));
    expect(ms.every((m) => ids.has(m.categoryId))).toBe(true);
    expect(ms.every((m) => m.accountId === 'nequi' || m.accountId === 'banco')).toBe(true);
    expect(ms.every((m) => m.amount > 0 && m.amount % 1000 === 0)).toBe(true);
    expect(ms.every((m) => m.note === SAMPLE_NOTE)).toBe(true);
  });

  it('cada mes gana más de lo que gasta (los saldos no quedan negativos)', () => {
    for (const month of new Set(ms.map((m) => m.date.slice(0, 7)))) {
      const of = (t: string) => ms.filter((m) => m.date.startsWith(month) && m.type === t).reduce((a, m) => a + m.amount, 0);
      expect(of('income')).toBeGreaterThan(of('expense'));
    }
  });

  it('es reproducible y sin cuentas no genera nada', () => {
    expect(sampleMovements(categories, ['nequi', 'banco'], today)).toEqual(ms);
    expect(sampleMovements(categories, [], today)).toEqual([]);
  });
});
