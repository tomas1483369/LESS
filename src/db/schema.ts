// Esquema de la base de datos de LESS (Drizzle). Reglas de la decisión 0007:
// amount_minor + currency_code (ISO 4217), transaction_date separado de created_at,
// UUID, created_at, updated_at y deleted_at (borrado lógico).
import { sql } from 'drizzle-orm';
import { check, index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

const timestamps = {
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  deletedAt: text('deleted_at'),
};

export const accounts = sqliteTable('accounts', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  kind: text('kind').notNull(),
  /** Tinta de la tarjeta (`AccountInk` de src/design/tokens.ts). */
  ink: text('ink').notNull(),
  openingBalanceMinor: integer('opening_balance_minor').notNull().default(0),
  /** Diseño de la tarjeta en la Billetera (clave de `walletArts`, decisiones 0015 y 0031). Nulo = el de su banco por el nombre. */
  cardArt: text('card_art'),
  /** Diseño de la franja en la pila del Inicio (clave de `stripArts`, decisión 0031). Nulo = el de su banco por el nombre. */
  cardStrip: text('card_strip'),
  currencyCode: text('currency_code').notNull().default('COP'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
});

export const categories = sqliteTable(
  'categories',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    /** Nombre del ícono Feather. */
    icon: text('icon').notNull(),
    /** Color por defecto (`CategoryTone` de src/design/tokens.ts). */
    tone: text('tone').notNull(),
    type: text('type', { enum: ['expense', 'income'] }).notNull(),
    isFavorite: integer('is_favorite', { mode: 'boolean' }).notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    ...timestamps,
  },
  (t) => [check('categories_type_check', sql`${t.type} in ('expense', 'income')`)],
);

export const movements = sqliteTable(
  'movements',
  {
    id: text('id').primaryKey(),
    type: text('type', { enum: ['expense', 'income'] }).notNull(),
    /** Siempre positivo; el tipo da el signo. Unidad mínima ISO 4217 (COP: centavos). */
    amountMinor: integer('amount_minor').notNull(),
    currencyCode: text('currency_code').notNull().default('COP'),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.id),
    /** Qué fue exactamente («Almuerzo corrientazo»). Vacío = se muestra la categoría. */
    name: text('name').notNull().default(''),
    /** Nota opcional (hasta 300 caracteres). */
    note: text('note').notNull().default(''),
    /** Pendiente = no pagado o no recibido: no mueve el saldo. */
    isPaid: integer('is_paid', { mode: 'boolean' }).notNull().default(true),
    /** Fecha local `YYYY-MM-DD` de cuando ocurrió (puede ser futura). */
    transactionDate: text('transaction_date').notNull(),
    /** Hora local `HH:mm`. */
    transactionTime: text('transaction_time').notNull(),
    ...timestamps,
  },
  (t) => [
    check('movements_type_check', sql`${t.type} in ('expense', 'income')`),
    check('movements_amount_check', sql`${t.amountMinor} > 0`),
    check('movements_note_length_check', sql`length(${t.note}) <= 300`),
    index('movements_date_idx').on(t.transactionDate, t.transactionTime),
    index('movements_account_idx').on(t.accountId),
    index('movements_category_date_idx').on(t.categoryId, t.transactionDate, t.transactionTime),
  ],
);

/** Paso de plata entre cuentas propias (decisión 0016). No es gasto ni ingreso y no tiene categoría. */
export const transfers = sqliteTable(
  'transfers',
  {
    id: text('id').primaryKey(),
    fromAccountId: text('from_account_id')
      .notNull()
      .references(() => accounts.id),
    toAccountId: text('to_account_id')
      .notNull()
      .references(() => accounts.id),
    /** Siempre positivo. Unidad mínima ISO 4217 (COP: centavos). */
    amountMinor: integer('amount_minor').notNull(),
    currencyCode: text('currency_code').notNull().default('COP'),
    note: text('note').notNull().default(''),
    transactionDate: text('transaction_date').notNull(),
    transactionTime: text('transaction_time').notNull(),
    ...timestamps,
  },
  (t) => [
    check('transfers_amount_check', sql`${t.amountMinor} > 0`),
    check('transfers_accounts_check', sql`${t.fromAccountId} <> ${t.toAccountId}`),
    check('transfers_note_length_check', sql`length(${t.note}) <= 300`),
    index('transfers_date_idx').on(t.transactionDate, t.transactionTime),
  ],
);

/**
 * Límites mensuales por categoría de gasto (decisión 0023). Cada fila rige desde `from_month`
 * (`AAAA-MM`) hasta que otra más reciente la reemplace; `amount_minor` nulo = sin límite.
 */
export const budgets = sqliteTable(
  'budgets',
  {
    id: text('id').primaryKey(),
    categoryId: text('category_id')
      .notNull()
      .references(() => categories.id),
    fromMonth: text('from_month').notNull(),
    /** Unidad mínima ISO 4217 (COP: centavos). Nulo = sin límite desde ese mes. */
    amountMinor: integer('amount_minor'),
    currencyCode: text('currency_code').notNull().default('COP'),
    ...timestamps,
  },
  (t) => [
    check('budgets_amount_check', sql`${t.amountMinor} IS NULL OR ${t.amountMinor} >= 0`),
    check('budgets_month_check', sql`length(${t.fromMonth}) = 7`),
    uniqueIndex('budgets_category_month_idx').on(t.categoryId, t.fromMonth),
  ],
);

/** Metas de ahorro (decisión 0026): objetivo y fecha límite opcional. Solo seguimiento, no mueven saldos. */
export const goals = sqliteTable(
  'goals',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    /** Nombre del ícono (como en las categorías). */
    icon: text('icon').notNull(),
    tone: text('tone').notNull(),
    /** Objetivo, positivo. Unidad mínima ISO 4217 (COP: centavos). */
    targetMinor: integer('target_minor').notNull(),
    currencyCode: text('currency_code').notNull().default('COP'),
    /** Fecha límite local `AAAA-MM-DD`, opcional. */
    deadline: text('deadline'),
    sortOrder: integer('sort_order').notNull().default(0),
    ...timestamps,
  },
  (t) => [
    check('goals_target_check', sql`${t.targetMinor} > 0`),
    check('goals_name_length_check', sql`length(${t.name}) BETWEEN 1 AND 60`),
  ],
);

/** Aportes (positivos) y retiros (negativos) a una meta. No afectan las cuentas. */
export const goalContributions = sqliteTable(
  'goal_contributions',
  {
    id: text('id').primaryKey(),
    goalId: text('goal_id')
      .notNull()
      .references(() => goals.id),
    amountMinor: integer('amount_minor').notNull(),
    currencyCode: text('currency_code').notNull().default('COP'),
    contributionDate: text('contribution_date').notNull(),
    note: text('note').notNull().default(''),
    ...timestamps,
  },
  (t) => [
    check('goal_contributions_amount_check', sql`${t.amountMinor} <> 0`),
    check('goal_contributions_note_length_check', sql`length(${t.note}) <= 300`),
    index('goal_contributions_goal_idx').on(t.goalId, t.contributionDate),
  ],
);

/** Lista de deseos (decisión 0027). La foto va dentro de la base cifrada como data URI JPEG. */
export const wishes = sqliteTable(
  'wishes',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    /** Precio opcional. Unidad mínima ISO 4217 (COP: centavos). */
    priceMinor: integer('price_minor'),
    currencyCode: text('currency_code').notNull().default('COP'),
    url: text('url'),
    /** `data:image/jpeg;base64,…` o null. */
    image: text('image'),
    note: text('note').notNull().default(''),
    status: text('status', { enum: ['wanted', 'bought', 'dropped'] }).notNull().default('wanted'),
    /** Cuándo se marcó como comprado o descartado. */
    decidedAt: text('decided_at'),
    ...timestamps,
  },
  (t) => [
    check('wishes_name_length_check', sql`length(${t.name}) BETWEEN 1 AND 80`),
    check('wishes_price_check', sql`${t.priceMinor} IS NULL OR ${t.priceMinor} >= 0`),
    check('wishes_status_check', sql`${t.status} in ('wanted', 'bought', 'dropped')`),
    check('wishes_note_length_check', sql`length(${t.note}) <= 300`),
  ],
);

export type AccountRow = typeof accounts.$inferSelect;
export type CategoryRow = typeof categories.$inferSelect;
export type MovementRow = typeof movements.$inferSelect;
export type TransferRow = typeof transfers.$inferSelect;
export type BudgetRow = typeof budgets.$inferSelect;
export type GoalRow = typeof goals.$inferSelect;
export type GoalContributionRow = typeof goalContributions.$inferSelect;
export type WishRow = typeof wishes.$inferSelect;
