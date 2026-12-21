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

/** Paso de plata entre cuentas propias (decisión 0016). `amount` en pesos, positivo. */
export type TransferEntry = {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
};

/**
 * Saldo de una cuenta: saldo inicial + ingresos − gastos (solo lo pagado)
 * − transferencias que salen + transferencias que entran.
 */
export function accountBalance(
  openingBalance: number,
  entries: readonly LedgerEntry[],
  accountId: string,
  transfers: readonly TransferEntry[] = [],
): number {
  let balance = openingBalance;
  for (const e of entries) {
    if (e.accountId !== accountId || !e.paid) continue;
    balance += e.type === 'income' ? e.amount : -e.amount;
  }
  for (const t of transfers) {
    if (t.fromAccountId === accountId) balance -= t.amount;
    if (t.toAccountId === accountId) balance += t.amount;
  }
  return balance;
}

/** Por qué una transferencia no es válida, o null si lo es. */
export function transferProblem(t: TransferEntry): string | null {
  if (!t.fromAccountId || !t.toAccountId) return 'Elige la cuenta de origen y la de destino';
  if (t.fromAccountId === t.toAccountId) return 'El origen y el destino deben ser cuentas distintas';
  if (!Number.isSafeInteger(t.amount) || t.amount <= 0) return 'El monto debe ser mayor que cero';
  return null;
}

/** Saldo total: la suma de los saldos de todas las cuentas. */
export function totalBalance(
  accounts: readonly { id: string; openingBalance: number }[],
  entries: readonly LedgerEntry[],
  transfers: readonly TransferEntry[] = [],
): number {
  return accounts.reduce((sum, a) => sum + accountBalance(a.openingBalance, entries, a.id, transfers), 0);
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
export function openingBalanceFor(
  currentBalance: number,
  entries: readonly LedgerEntry[],
  accountId: string,
  transfers: readonly TransferEntry[] = [],
): number {
  return currentBalance - accountBalance(0, entries, accountId, transfers);
}

/** Efecto de un movimiento o transferencia sobre el saldo de una cuenta (negativo = resta). */
export type BalanceEffect = { accountId: string; delta: number };

/**
 * Saldo que tendría `accountId` después de guardar: el actual, sin el efecto que ya tenía lo
 * que se está editando (`previous`) y con el nuevo (`next`). Para avisar si queda en negativo (0019).
 */
export function balanceAfter(
  currentBalance: number,
  accountId: string,
  change: { previous?: BalanceEffect; next: BalanceEffect },
): number {
  const undo = change.previous?.accountId === accountId ? change.previous.delta : 0;
  const apply = change.next.accountId === accountId ? change.next.delta : 0;
  return currentBalance - undo + apply;
}
