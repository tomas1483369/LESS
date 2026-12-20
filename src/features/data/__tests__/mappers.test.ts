import { describe, expect, it } from '@jest/globals';

import { movementPatch, movementToRow, rowToAccount, rowToMovement } from '../mappers';

const stamps = { createdAt: '2026-12-20T12:00:00.000Z', updatedAt: '2026-12-20T12:00:00.000Z', deletedAt: null };

describe('mapeo entre la base (amount_minor) y las pantallas (pesos)', () => {
  it('lee un movimiento en pesos', () => {
    const m = rowToMovement({
      id: 'a',
      type: 'expense',
      amountMinor: 1_600_000,
      currencyCode: 'COP',
      accountId: 'nequi',
      categoryId: 'comida',
      name: 'Almuerzo',
      note: '',
      isPaid: true,
      transactionDate: '2026-12-20',
      transactionTime: '12:05',
      ...stamps,
    });
    expect(m).toEqual({
      id: 'a',
      type: 'expense',
      amount: 16_000,
      accountId: 'nequi',
      categoryId: 'comida',
      name: 'Almuerzo',
      note: '',
      paid: true,
      date: '2026-12-20',
      time: '12:05',
    });
  });

  it('escribe un movimiento en centavos COP con sus marcas de tiempo', () => {
    const row = movementToRow(
      { type: 'income', amount: 2_600_000, accountId: 'b', categoryId: 's', name: 'Salario', note: 'dic', paid: false, date: '2026-12-19', time: '08:00' },
      'id-1',
      '2026-12-20T12:00:00.000Z',
    );
    expect(row).toEqual({
      id: 'id-1',
      type: 'income',
      amountMinor: 260_000_000,
      currencyCode: 'COP',
      accountId: 'b',
      categoryId: 's',
      name: 'Salario',
      note: 'dic',
      isPaid: false,
      transactionDate: '2026-12-19',
      transactionTime: '08:00',
      createdAt: '2026-12-20T12:00:00.000Z',
      updatedAt: '2026-12-20T12:00:00.000Z',
      deletedAt: null,
    });
  });

  it('rechaza un monto de cero o negativo antes de llegar a la base', () => {
    const base = { type: 'expense' as const, accountId: 'n', categoryId: 'c', name: '', note: '', paid: true, date: '2026-12-20', time: '10:00' };
    expect(() => movementToRow({ ...base, amount: 0 }, 'x', 'now')).toThrow();
    expect(() => movementToRow({ ...base, amount: -5 }, 'x', 'now')).toThrow();
  });

  it('lee el saldo inicial de una cuenta en pesos', () => {
    const a = rowToAccount({ id: 'n', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalanceMinor: 5_000_000, cardArt: null, currencyCode: 'COP', sortOrder: 0, ...stamps });
    expect(a).toEqual({ id: 'n', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalance: 50_000, cardArt: null });
  });
});

describe('cuentas con saldo inicial negativo (decisión 0014)', () => {
  it('lee un saldo inicial negativo', () => {
    const a = rowToAccount({ id: 'n', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalanceMinor: -20_000_000, cardArt: null, currencyCode: 'COP', sortOrder: 0, ...stamps });
    expect(a.openingBalance).toBe(-200_000);
  });
});

describe('diseño de tarjeta de la cuenta (decisión 0015)', () => {
  const base = { id: 'n', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalanceMinor: 0, currencyCode: 'COP', sortOrder: 0, ...stamps };

  it('lee la clave elegida', () => {
    expect(rowToAccount({ ...base, cardArt: 'nequi-flores' }).cardArt).toBe('nequi-flores');
  });

  it('sin elección (nulo) queda nulo: la tarjeta usa el diseño de su banco por el nombre', () => {
    expect(rowToAccount({ ...base, cardArt: null }).cardArt).toBeNull();
  });

  it('una clave que ya no existe se lee como nula', () => {
    expect(rowToAccount({ ...base, cardArt: 'diseno-retirado' }).cardArt).toBeNull();
  });
});

describe('movementPatch (editar un movimiento)', () => {
  it('convierte los datos editados y solo toca updated_at', () => {
    const patch = movementPatch(
      { type: 'expense', amount: 18_000, accountId: 'b', categoryId: 'r', name: 'Cena', note: 'con Ana', paid: false, date: '2026-12-19', time: '20:15' },
      '2026-12-20T15:00:00.000Z',
    );
    expect(patch).toEqual({
      type: 'expense',
      amountMinor: 1_800_000,
      accountId: 'b',
      categoryId: 'r',
      name: 'Cena',
      note: 'con Ana',
      isPaid: false,
      transactionDate: '2026-12-19',
      transactionTime: '20:15',
      updatedAt: '2026-12-20T15:00:00.000Z',
    });
    expect(patch).not.toHaveProperty('id');
    expect(patch).not.toHaveProperty('createdAt');
  });

  it('rechaza un monto de cero', () => {
    expect(() =>
      movementPatch({ type: 'expense', amount: 0, accountId: 'b', categoryId: 'r', name: '', note: '', paid: true, date: '2026-12-19', time: '20:15' }, 'now'),
    ).toThrow();
  });
});
