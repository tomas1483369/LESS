// Formato de dinero. Reglas de la decisión 0007: montos enteros en la unidad mínima
// de la moneda; COP se muestra sin decimales. No depende de React Native.

const MINUS = '\u2212';

const copDigits = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
  useGrouping: true,
});

export type SignDisplay = 'auto' | 'always' | 'never';

/**
 * Formatea pesos colombianos: `formatCOP(-8500)` → `−$ 8.500`,
 * `formatCOP(2600000, 'always')` → `+$ 2.600.000`.
 * `amount` va en pesos enteros (COP no tiene unidad menor en uso).
 */
export function formatCOP(amount: number, sign: SignDisplay = 'auto'): string {
  const digits = copDigits.format(Math.abs(Math.round(amount)));
  const body = `$ ${digits}`;
  if (sign === 'never' || amount === 0) return body;
  if (amount < 0) return `${MINUS}${body}`;
  return sign === 'always' ? `+${body}` : body;
}

/** Solo las cifras, sin símbolo: `3.482.650`. */
export function formatCOPDigits(amount: number): string {
  return copDigits.format(Math.abs(Math.round(amount)));
}

/** Lo que se muestra en lugar de una cifra cuando los montos están ocultos. */
export const HIDDEN_AMOUNT = '$ ••••••';
