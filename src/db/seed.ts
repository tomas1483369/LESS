// Datos iniciales de LESS (decisión 0013). Se crean una sola vez, en una transacción.
import { count } from 'drizzle-orm';
import * as Crypto from 'expo-crypto';

import type { IconName } from '@/design/components/Icon';
import type { AccountInk, CategoryTone } from '@/design/tokens';

import type { OpenedDatabase } from './client';
import { accounts, categories } from './schema';

type SeedCategory = { name: string; icon: IconName; tone: CategoryTone; favorite?: boolean };

// Íconos Feather y tonos provisionales: el diseño puede ajustarlos después.
export const incomeCategories: SeedCategory[] = [
  { name: 'Salario', icon: 'briefcase', tone: 'hoja' },
  { name: 'Inversión', icon: 'trending-up', tone: 'petroleo' },
  { name: 'Recompensas', icon: 'star', tone: 'arena' },
  { name: 'Regalos', icon: 'gift', tone: 'vino' },
  { name: 'Negocio', icon: 'shopping-bag', tone: 'durazno' },
  { name: 'Otro', icon: 'more-horizontal', tone: 'pizarra' },
];

export const expenseCategories: SeedCategory[] = [
  { name: 'Supermercado', icon: 'shopping-cart', tone: 'hoja', favorite: true },
  { name: 'Ropa', icon: 'tag', tone: 'fucsia' },
  { name: 'Casa', icon: 'home', tone: 'durazno' },
  { name: 'Entretenimiento', icon: 'film', tone: 'lila' },
  { name: 'Transporte', icon: 'navigation', tone: 'cielo', favorite: true },
  { name: 'Regalos', icon: 'gift', tone: 'vino' },
  { name: 'Viaje', icon: 'map', tone: 'petroleo' },
  { name: 'Educación', icon: 'book-open', tone: 'indigo' },
  { name: 'Comida', icon: 'coffee', tone: 'coral', favorite: true },
  { name: 'Trabajo', icon: 'briefcase', tone: 'cafe' },
  { name: 'Electrónica', icon: 'monitor', tone: 'acero' },
  { name: 'Deporte', icon: 'activity', tone: 'lima' },
  { name: 'Restaurante', icon: 'restaurant', tone: 'arena' },
  { name: 'Salud', icon: 'heart', tone: 'rosa' },
  { name: 'Comunicaciones', icon: 'smartphone', tone: 'menta' },
  { name: 'Otro', icon: 'more-horizontal', tone: 'pizarra' },
];

const initialAccounts: { name: string; kind: string; ink: AccountInk }[] = [
  { name: 'Nequi', kind: 'Billetera digital', ink: 'violeta' },
  { name: 'Bancolombia', kind: 'Cuenta de ahorros', ink: 'naranja' },
  { name: 'Efectivo', kind: 'En la billetera', ink: 'ocre' },
];

/** Crea las cuentas y categorías iniciales si la base todavía no tiene categorías. */
export function seedIfEmpty({ db, sqlite }: OpenedDatabase): void {
  const [{ total }] = db.select({ total: count() }).from(categories).all();
  if (total > 0) return;

  const now = new Date().toISOString();
  const stamps = { createdAt: now, updatedAt: now };

  sqlite.withTransactionSync(() => {
    db.insert(accounts)
      .values(initialAccounts.map((a, i) => ({ id: Crypto.randomUUID(), ...a, openingBalanceMinor: 0, sortOrder: i, ...stamps })))
      .run();
    db.insert(categories)
      .values([
        ...incomeCategories.map((c, i) => ({ type: 'income' as const, c, i })),
        ...expenseCategories.map((c, i) => ({ type: 'expense' as const, c, i })),
      ].map(({ type, c, i }) => ({
        id: Crypto.randomUUID(),
        name: c.name,
        icon: c.icon,
        tone: c.tone,
        type,
        isFavorite: c.favorite ?? false,
        sortOrder: i,
        ...stamps,
      })))
      .run();
  });
}
