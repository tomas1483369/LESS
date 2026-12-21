import { describe, expect, it } from '@jest/globals';

import {
  accountBalance,
  balanceAfter,
  openingBalanceFor,
  pesosFromMinor,
  pesosToMinor,
  signedPesosFromMinor,
  signedPesosToMinor,
  totalBalance,
  transferProblem,
  type LedgerEntry,
} from '../ledger';

describe('pesosToMinor / pesosFromMinor (COP, exponente ISO 4217 = 2)', () => {
  it('convierte pesos enteros a centavos y de vuelta', () => {
    expect(pesosToMinor(8_500)).toBe(850_000);
    expect(pesosFromMinor(850_000)).toBe(8_500);
    expect(pesosToMinor(0)).toBe(0);
  });

  it('rechaza montos que no son pesos enteros no negativos', () => {
    expect(() => pesosToMinor(10.5)).toThrow();
    expect(() => pesosToMinor(-1)).toThrow();
    expect(() => pesosToMinor(Number.NaN)).toThrow();
    expect(() => pesosToMinor(Number.MAX_SAFE_INTEGER)).toThrow();
  });

  it('rechaza un amount_minor que no corresponde a pesos enteros', () => {
    expect(() => pesosFromMinor(850_050)).toThrow();
  });
});

const entry = (e: Partial<LedgerEntry>): LedgerEntry => ({
  accountId: 'nequi',
  type: 'expense',
  amount: 1_000,
  paid: true,
  ...e,
});

describe('accountBalance', () => {
  it('parte del saldo inicial: el ingreso suma y el gasto resta', () => {
    const entries = [entry({ type: 'income', amount: 100_000 }), entry({ type: 'expense', amount: 30_000 })];
    expect(accountBalance(50_000, entries, 'nequi')).toBe(120_000);
  });

  it('ignora lo pendiente (no pagado o no recibido)', () => {
    const entries = [entry({ type: 'expense', amount: 89_900, paid: false }), entry({ type: 'income', amount: 5_000, paid: false })];
    expect(accountBalance(10_000, entries, 'nequi')).toBe(10_000);
  });

  it('solo cuenta los movimientos de esa cuenta', () => {
    const entries = [entry({ accountId: 'efectivo', amount: 7_000 }), entry({ amount: 2_000 })];
    expect(accountBalance(0, entries, 'nequi')).toBe(-2_000);
  });
});

describe('totalBalance', () => {
  it('suma los saldos de todas las cuentas', () => {
    const accounts = [
      { id: 'nequi', openingBalance: 0 },
      { id: 'efectivo', openingBalance: 20_000 },
    ];
    const entries = [entry({ type: 'income', amount: 100_000 }), entry({ accountId: 'efectivo', amount: 5_000 }), entry({ amount: 1, paid: false })];
    expect(totalBalance(accounts, entries)).toBe(115_000);
  });
});

describe('signedPesosToMinor / signedPesosFromMinor (saldos, pueden ser negativos)', () => {
  it('convierte saldos con signo', () => {
    expect(signedPesosToMinor(-15_000)).toBe(-1_500_000);
    expect(signedPesosFromMinor(-1_500_000)).toBe(-15_000);
    expect(signedPesosToMinor(0)).toBe(0);
  });

  it('rechaza lo que no son pesos enteros', () => {
    expect(() => signedPesosToMinor(1.5)).toThrow();
    expect(() => signedPesosFromMinor(-150)).toThrow();
  });
});

describe('openingBalanceFor (saldo inicial a partir del saldo actual, decisión 0014)', () => {
  it('descuenta lo pagado para que el saldo resultante sea el actual', () => {
    const entries = [entry({ type: 'expense', amount: 15_000 }), entry({ type: 'income', amount: 100_000 })];
    const opening = openingBalanceFor(500_000, entries, 'nequi');
    expect(opening).toBe(415_000);
    expect(accountBalance(opening, entries, 'nequi')).toBe(500_000);
  });

  it('ignora lo pendiente y las otras cuentas', () => {
    const entries = [entry({ amount: 9_000, paid: false }), entry({ accountId: 'efectivo', amount: 4_000 })];
    expect(openingBalanceFor(20_000, entries, 'nequi')).toBe(20_000);
  });

  it('puede dar un saldo inicial negativo', () => {
    const entries = [entry({ type: 'income', amount: 300_000 })];
    expect(openingBalanceFor(100_000, entries, 'nequi')).toBe(-200_000);
  });
});

describe('transferencias (decisión 0016)', () => {
  const t = (from: string, to: string, amount: number) => ({ fromAccountId: from, toAccountId: to, amount });

  it('restan del origen y suman al destino', () => {
    const transfers = [t('bancolombia', 'nequi', 50_000)];
    expect(accountBalance(0, [], 'bancolombia', transfers)).toBe(-50_000);
    expect(accountBalance(0, [], 'nequi', transfers)).toBe(50_000);
    expect(accountBalance(10_000, [], 'efectivo', transfers)).toBe(10_000);
  });

  it('no cambian el saldo total', () => {
    const accounts = [
      { id: 'bancolombia', openingBalance: 100_000 },
      { id: 'nequi', openingBalance: 0 },
    ];
    expect(totalBalance(accounts, [], [t('bancolombia', 'nequi', 30_000)])).toBe(100_000);
  });

  it('openingBalanceFor las tiene en cuenta', () => {
    const transfers = [t('bancolombia', 'nequi', 40_000)];
    const opening = openingBalanceFor(100_000, [], 'nequi', transfers);
    expect(accountBalance(opening, [], 'nequi', transfers)).toBe(100_000);
  });

  it('valida origen distinto del destino y monto positivo', () => {
    expect(transferProblem(t('a', 'b', 1_000))).toBeNull();
    expect(transferProblem(t('a', 'a', 1_000))).toMatch(/distint/);
    expect(transferProblem(t('a', 'b', 0))).toMatch(/mayor que cero/);
  });
});

describe('transferProblem con cuentas sin elegir (revisión general)', () => {
  it('rechaza origen o destino vacíos', () => {
    expect(transferProblem({ fromAccountId: '', toAccountId: 'n', amount: 1_000 })).toMatch(/cuenta/i);
    expect(transferProblem({ fromAccountId: 'b', toAccountId: '', amount: 1_000 })).toMatch(/cuenta/i);
  });
});

describe('balanceAfter (aviso de saldo negativo, decisión 0019)', () => {
  it('nuevo gasto: resta del saldo actual', () => {
    expect(balanceAfter(10_000, 'n', { next: { accountId: 'n', delta: -15_000 } })).toBe(-5_000);
  });

  it('otra cuenta: no cambia', () => {
    expect(balanceAfter(10_000, 'n', { next: { accountId: 'b', delta: -15_000 } })).toBe(10_000);
  });

  it('al editar, descuenta lo que el movimiento ya restaba', () => {
    // El saldo actual (2.000) ya incluye un gasto de 8.000; se cambia a 9.000.
    expect(balanceAfter(2_000, 'n', { previous: { accountId: 'n', delta: -8_000 }, next: { accountId: 'n', delta: -9_000 } })).toBe(1_000);
  });

  it('al cambiar de cuenta al editar, la cuenta vieja recupera el valor', () => {
    expect(balanceAfter(2_000, 'n', { previous: { accountId: 'n', delta: -8_000 }, next: { accountId: 'b', delta: -8_000 } })).toBe(10_000);
  });
});
