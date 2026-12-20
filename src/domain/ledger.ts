// Reglas financieras de LESS. No depende de React Native (decisión 0007).

/** Exponente ISO 4217 del peso colombiano: 1 peso = 100 centavos. */
const COP_MINOR_PER_UNIT = 100;

/** Pesos enteros (lo que usa la UI) → `amount_minor` en centavos (lo que guarda la base). */
export function pesosToMinor(pesos: number): number {
  if (!Number.isSafeInteger(pesos) || pesos < 0) {
    throw new RangeError(`Monto inválido: ${pesos}. Debe ser un entero de pesos no negativo.`);
  }
  const minor = pesos * COP_MINOR_PER_UNIT;
  if (!Number.isSafeInteger(minor)) throw new RangeError(`Monto demasiado grande: ${pesos}`);
  return minor;
}

/** `amount_minor` en centavos → pesos enteros. LESS no registra centavos sueltos. */
export function pesosFromMinor(minor: number): number {
  if (!Number.isSafeInteger(minor) || minor < 0 || minor % COP_MINOR_PER_UNIT !== 0) {
    throw new RangeError(`amount_minor inválido: ${minor}`);
  }
  return minor / COP_MINOR_PER_UNIT;
}

/** Lo mínimo de un movimiento que afecta los saldos. `amount` en pesos, siempre positivo. */
export type LedgerEntry = {
  accountId: string;
  type: 'expense' | 'income';
  amount: number;
  /** Pendiente = no pagado o no recibido: no mueve el saldo. */
  paid: boolean;
};

/** Saldo de una cuenta: saldo inicial + ingresos − gastos, solo de lo pagado. */
export function accountBalance(openingBalance: number, entries: readonly LedgerEntry[], accountId: string): number {
  let balance = openingBalance;
  for (const e of entries) {
    if (e.accountId !== accountId || !e.paid) continue;
    balance += e.type === 'income' ? e.amount : -e.amount;
  }
  return balance;
}

/** Saldo total: la suma de los saldos de todas las cuentas. */
export function totalBalance(
  accounts: readonly { id: string; openingBalance: number }[],
  entries: readonly LedgerEntry[],
): number {
  return accounts.reduce((sum, a) => sum + accountBalance(a.openingBalance, entries, a.id), 0);
}

/** Saldos con signo (el saldo inicial puede ser negativo) → centavos. */
export function signedPesosToMinor(pesos: number): number {
  return pesos < 0 ? -pesosToMinor(-pesos) : pesosToMinor(pesos);
}

/** Centavos con signo → pesos enteros. */
export function signedPesosFromMinor(minor: number): number {
  return minor < 0 ? -pesosFromMinor(-minor) : pesosFromMinor(minor);
}

/**
 * Saldo inicial que hace que la cuenta muestre `currentBalance` hoy (decisión 0014):
 * saldo actual − (ingresos pagados − gastos pagados). Puede ser negativo.
 */
export function openingBalanceFor(currentBalance: number, entries: readonly LedgerEntry[], accountId: string): number {
  return currentBalance - accountBalance(0, entries, accountId);
}
