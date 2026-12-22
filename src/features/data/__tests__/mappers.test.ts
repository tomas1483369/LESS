import { describe, expect, it } from '@jest/globals';

import { movementPatch, movementToRow, rowToAccount, rowToMovement, rowToTransfer, transferPatch, transferToRow } from '../mappers';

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
    const a = rowToAccount({ id: 'n', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalanceMinor: 5_000_000, cardArt: null, cardStrip: null, currencyCode: 'COP', sortOrder: 0, ...stamps });
    expect(a).toEqual({ id: 'n', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalance: 50_000, cardArt: null, cardStrip: null });
  });
});

describe('cuentas con saldo inicial negativo (decisión 0014)', () => {
  it('lee un saldo inicial negativo', () => {
    const a = rowToAccount({ id: 'n', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalanceMinor: -20_000_000, cardArt: null, cardStrip: null, currencyCode: 'COP', sortOrder: 0, ...stamps });
    expect(a.openingBalance).toBe(-200_000);
  });
});

describe('diseño de tarjeta de la cuenta (decisión 0015)', () => {
  const base = { id: 'n', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalanceMinor: 0, cardStrip: null, currencyCode: 'COP', sortOrder: 0, ...stamps };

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

describe('transferencias (decisión 0016)', () => {
  const t = { fromAccountId: 'b', toAccountId: 'n', amount: 50_000, note: 'para el mes', date: '2026-12-20', time: '09:30' };

  it('escribe y lee una transferencia en centavos COP', () => {
    const row = transferToRow(t, 'tr-1', '2026-12-20T14:00:00.000Z');
    expect(row).toEqual({
      id: 'tr-1',
      fromAccountId: 'b',
      toAccountId: 'n',
      amountMinor: 5_000_000,
      currencyCode: 'COP',
      note: 'para el mes',
      transactionDate: '2026-12-20',
      transactionTime: '09:30',
      createdAt: '2026-12-20T14:00:00.000Z',
      updatedAt: '2026-12-20T14:00:00.000Z',
      deletedAt: null,
    });
    expect(rowToTransfer(row)).toEqual({ id: 'tr-1', ...t });
  });

  it('el parche de edición solo toca updated_at', () => {
    const patch = transferPatch(t, 'now');
    expect(patch).toMatchObject({ amountMinor: 5_000_000, updatedAt: 'now' });
    expect(patch).not.toHaveProperty('id');
    expect(patch).not.toHaveProperty('createdAt');
  });

  it('rechaza la misma cuenta de origen y destino, o un monto de cero', () => {
    expect(() => transferToRow({ ...t, toAccountId: 'b' }, 'x', 'now')).toThrow(/distint/);
    expect(() => transferPatch({ ...t, amount: 0 }, 'now')).toThrow(/mayor que cero/);
  });
});

describe('diseño de Inicio aparte del de la Billetera (decisión 0031)', () => {
  const base = { id: 'n', name: 'Bancolombia', kind: 'Ahorros', ink: 'naranja', openingBalanceMinor: 0, cardArt: 'bancolombia-arcoiris', currencyCode: 'COP', sortOrder: 0, ...stamps };

  it('lee cada clave en su propia lista', () => {
    const a = rowToAccount({ ...base, cardStrip: 'bancolombia-trazos' });
    expect(a.cardArt).toBe('bancolombia-arcoiris');
    expect(a.cardStrip).toBe('bancolombia-trazos');
  });

  it('una clave que solo existe en la Billetera no vale para Inicio', () => {
    expect(rowToAccount({ ...base, cardStrip: 'bancolombia-arcoiris' }).cardStrip).toBeNull();
  });

  it('los diseños retirados se leen como nulos y la tarjeta usa el de su banco', () => {
    const a = rowToAccount({ ...base, cardArt: 'bancolombia-arcos', cardStrip: 'nu-morado' });
    expect(a.cardArt).toBeNull();
    expect(a.cardStrip).toBeNull();
  });
});
