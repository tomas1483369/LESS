import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// SPIKE: tabla solo para la prueba de compatibilidad (odd/tasks/spike-compatibilidad.md).
// El esquema definitivo de LESS irá en su propia feature.
export const spikeMovements = sqliteTable('spike_movements', {
  id: text('id').primaryKey(),
  amountMinor: integer('amount_minor').notNull(),
  currencyCode: text('currency_code').notNull(),
  note: text('note').notNull(),
  transactionDate: text('transaction_date').notNull(),
  createdAt: text('created_at').notNull(),
});
