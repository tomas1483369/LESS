import { describe, expect, it } from '@jest/globals';

import { accountBalance, pesosFromMinor, pesosToMinor, totalBalance, type LedgerEntry } from '../ledger';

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
