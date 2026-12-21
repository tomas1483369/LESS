import { describe, expect, it, jest } from '@jest/globals';

jest.mock('expo-crypto', () => ({ randomUUID: () => 'id' }));

// eslint-disable-next-line import/first
import { expenseCategories, incomeCategories } from '../seed';

describe('categorías iniciales', () => {
  it('cada categoría de gasto tiene un color distinto', () => {
    const tones = expenseCategories.map((c) => c.tone);
    expect(new Set(tones).size).toBe(tones.length);
  });

  it('cada categoría de ingreso tiene un color distinto', () => {
    const tones = incomeCategories.map((c) => c.tone);
    expect(new Set(tones).size).toBe(tones.length);
  });
});
