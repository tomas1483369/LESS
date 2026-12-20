// DATOS DE EJEMPLO (sintéticos). Viven en memoria y se pierden al cerrar la app.
// Se reemplazan por la base de datos cifrada en la feature del modelo de datos (decisión 0007).

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { AccountInk, CategoryTone } from '@/design/tokens';
import type { IconName } from '@/design/components/Icon';

export type Account = {
  id: string;
  name: string;
  kind: string;
  ink: AccountInk;
  /** Saldo inicial en pesos; el saldo visible suma los movimientos. */
  openingBalance: number;
};

export type Category = {
  id: string;
  name: string;
  icon: IconName;
  /** Color por defecto de la categoría. */
  tone: CategoryTone;
  type: 'expense' | 'income';
};

export type Movement = {
  id: string;
  type: 'expense' | 'income';
  /** Pesos enteros, siempre positivos; el tipo da el signo. */
  amount: number;
  accountId: string;
  categoryId: string;
  /** Qué fue exactamente («Almuerzo corrientazo»). */
  name: string;
  /** Nota opcional. */
  note: string;
  /** Pendiente = aún no pagado (o no recibido); no mueve el saldo. */
  paid: boolean;
  /** Fecha local `YYYY-MM-DD` de cuando ocurrió. */
  date: string;
  /** Hora local `HH:mm`. */
  time: string;
};

export const accounts: Account[] = [
  { id: 'nequi', name: 'Nequi', kind: 'Billetera digital', ink: 'violeta', openingBalance: 634_750 },
  { id: 'bancolombia', name: 'Bancolombia', kind: 'Cuenta de ahorros', ink: 'naranja', openingBalance: 370_350 },
  { id: 'efectivo', name: 'Efectivo', kind: 'En la billetera', ink: 'ocre', openingBalance: 208_500 },
];

export const categories: Category[] = [
  { id: 'mercado', name: 'Mercado', icon: 'shopping-cart', tone: 'lila', type: 'expense' },
  { id: 'comida', name: 'Comida', icon: 'coffee', tone: 'durazno', type: 'expense' },
  { id: 'transporte', name: 'Transporte', icon: 'navigation', tone: 'cielo', type: 'expense' },
  { id: 'hogar', name: 'Hogar', icon: 'home', tone: 'arena', type: 'expense' },
  { id: 'salud', name: 'Salud', icon: 'heart', tone: 'rosa', type: 'expense' },
  { id: 'ocio', name: 'Ocio', icon: 'film', tone: 'menta', type: 'expense' },
  { id: 'salario', name: 'Salario', icon: 'briefcase', tone: 'hoja', type: 'income' },
  { id: 'otros-ingresos', name: 'Otros ingresos', icon: 'plus-circle', tone: 'pizarra', type: 'income' },
];

/** Categorías que salen como atajo en el botón «+». */
export const defaultFavoriteCategoryIds = ['comida', 'transporte', 'mercado'];

export function localISODate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return localISODate(d);
}

/** Un día del mes anterior, para que haya historia que navegar. */
function dayOfPreviousMonth(day: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  d.setDate(day);
  return localISODate(d);
}

const seedMovements: Movement[] = [
  { id: 'm1', type: 'expense', amount: 8_500, accountId: 'efectivo', categoryId: 'mercado', name: 'Tienda de la esquina', note: '', paid: true, time: '12:31', date: daysAgo(0) },
  { id: 'm2', type: 'expense', amount: 16_000, accountId: 'nequi', categoryId: 'comida', name: 'Almuerzo', note: '', paid: true, time: '12:05', date: daysAgo(0) },
  { id: 'm3', type: 'expense', amount: 2_950, accountId: 'nequi', categoryId: 'transporte', name: 'Pasaje', note: '', paid: true, time: '07:42', date: daysAgo(0) },
  { id: 'm4', type: 'income', amount: 2_600_000, accountId: 'bancolombia', categoryId: 'salario', name: 'Salario', note: '', paid: true, time: '08:00', date: daysAgo(1) },
  { id: 'm5', type: 'expense', amount: 1_350_000, accountId: 'bancolombia', categoryId: 'hogar', name: 'Arriendo', note: '', paid: true, time: '09:15', date: daysAgo(1) },
  { id: 'm6', type: 'expense', amount: 18_500, accountId: 'nequi', categoryId: 'ocio', name: 'Cine', note: '', paid: true, time: '20:10', date: daysAgo(3) },
  { id: 'm7', type: 'expense', amount: 89_900, accountId: 'bancolombia', categoryId: 'hogar', name: 'Internet', note: 'Vence el 25', paid: false, time: '09:00', date: daysAgo(0) },
  { id: 'p1', type: 'income', amount: 2_600_000, accountId: 'bancolombia', categoryId: 'salario', name: 'Salario', note: '', paid: true, time: '08:00', date: dayOfPreviousMonth(28) },
  { id: 'p2', type: 'expense', amount: 185_000, accountId: 'nequi', categoryId: 'mercado', name: 'Mercado del mes', note: '', paid: true, time: '18:40', date: dayOfPreviousMonth(16) },
  { id: 'p3', type: 'expense', amount: 1_350_000, accountId: 'bancolombia', categoryId: 'hogar', name: 'Arriendo', note: '', paid: true, time: '10:00', date: dayOfPreviousMonth(1) },
];

type NewMovement = Omit<Movement, 'id'>;

type DemoStore = {
  accounts: Account[];
  categories: Category[];
  favoriteCategoryIds: string[];
  movements: Movement[];
  balanceOf: (accountId: string) => number;
  total: number;
  addMovement: (m: NewMovement) => Movement;
  removeMovement: (id: string) => void;
  restoreMovement: (m: Movement) => void;
  /** El último movimiento registrado, para ofrecer «Deshacer». */
  justAdded: Movement | null;
  dismissJustAdded: () => void;
};

const DemoStoreContext = createContext<DemoStore | null>(null);

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [movements, setMovements] = useState<Movement[]>(seedMovements);
  const [justAdded, setJustAdded] = useState<Movement | null>(null);
  const dismissJustAdded = useCallback(() => setJustAdded(null), []);

  const balanceOf = useCallback(
    (accountId: string) => {
      const opening = accounts.find((a) => a.id === accountId)?.openingBalance ?? 0;
      return movements
        .filter((m) => m.accountId === accountId && m.paid)
        .reduce((sum, m) => sum + (m.type === 'income' ? m.amount : -m.amount), opening);
    },
    [movements],
  );

  const addMovement = useCallback((m: NewMovement) => {
    const created: Movement = { ...m, id: `m${Date.now()}` };
    setMovements((prev) => [created, ...prev]);
    setJustAdded(created);
    return created;
  }, []);

  const removeMovement = useCallback((id: string) => {
    setMovements((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const restoreMovement = useCallback((m: Movement) => {
    setMovements((prev) => (prev.some((x) => x.id === m.id) ? prev : [m, ...prev]));
  }, []);

  const value = useMemo<DemoStore>(() => {
    const total = accounts.reduce((sum, a) => sum + balanceOf(a.id), 0);
    return {
      accounts,
      categories,
      favoriteCategoryIds: defaultFavoriteCategoryIds,
      movements,
      balanceOf,
      total,
      addMovement,
      removeMovement,
      restoreMovement,
      justAdded,
      dismissJustAdded,
    };
  }, [movements, balanceOf, addMovement, removeMovement, restoreMovement, justAdded, dismissJustAdded]);

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore(): DemoStore {
  const store = useContext(DemoStoreContext);
  if (!store) throw new Error('useDemoStore debe usarse dentro de DemoStoreProvider');
  return store;
}
