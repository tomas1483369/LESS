// Conversión entre las filas de la base (amount_minor, ISO 4217) y los modelos de las pantallas (pesos).
import { stripArts, walletArts, type StripArtKey, type WalletArtKey } from '@/design/cardArt';
import type { IconName } from '@/design/components/Icon';
import type { AccountInk, CategoryTone } from '@/design/tokens';
import type { AccountRow, CategoryRow, MovementRow, TransferRow } from '@/db/schema';
import { pesosFromMinor, pesosToMinor, signedPesosFromMinor, transferProblem } from '@/domain/ledger';

import type { Account, Category, Movement, NewMovement, NewTransfer, Transfer } from './types';

/** Una clave guardada que ya no existe (diseño retirado) se trata como «sin elección». */
// Una clave que ya no existe (diseño retirado) se lee como nula: la tarjeta usa el de su banco.
function toWalletArt(key: string | null): WalletArtKey | null {
  return key !== null && Object.prototype.hasOwnProperty.call(walletArts, key) ? (key as WalletArtKey) : null;
}

function toStripArt(key: string | null): StripArtKey | null {
  return key !== null && Object.prototype.hasOwnProperty.call(stripArts, key) ? (key as StripArtKey) : null;
}

export function rowToAccount(r: AccountRow): Account {
  return {
    id: r.id,
    name: r.name,
    kind: r.kind,
    ink: r.ink as AccountInk,
    openingBalance: signedPesosFromMinor(r.openingBalanceMinor),
    cardArt: toWalletArt(r.cardArt),
    cardStrip: toStripArt(r.cardStrip),
  };
}

export function rowToCategory(r: CategoryRow): Category {
  return { id: r.id, name: r.name, icon: r.icon as IconName, tone: r.tone as CategoryTone, type: r.type, isFavorite: r.isFavorite };
}

export function rowToMovement(r: MovementRow): Movement {
  return {
    id: r.id,
    type: r.type,
    amount: pesosFromMinor(r.amountMinor),
    accountId: r.accountId,
    categoryId: r.categoryId,
    name: r.name,
    note: r.note,
    paid: r.isPaid,
    date: r.transactionDate,
    time: r.transactionTime,
  };
}

export function movementToRow(m: NewMovement, id: string, now: string): MovementRow {
  if (m.amount <= 0) throw new RangeError('El monto de un movimiento debe ser mayor que cero');
  return {
    id,
    type: m.type,
    amountMinor: pesosToMinor(m.amount),
    currencyCode: 'COP',
    accountId: m.accountId,
    categoryId: m.categoryId,
    name: m.name,
    note: m.note,
    isPaid: m.paid,
    transactionDate: m.date,
    transactionTime: m.time,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}

/** Campos que cambian al editar un movimiento: conserva id y created_at; actualiza updated_at. */
export function movementPatch(m: NewMovement, now: string) {
  if (m.amount <= 0) throw new RangeError('El monto de un movimiento debe ser mayor que cero');
  return {
    type: m.type,
    amountMinor: pesosToMinor(m.amount),
    accountId: m.accountId,
    categoryId: m.categoryId,
    name: m.name,
    note: m.note,
    isPaid: m.paid,
    transactionDate: m.date,
    transactionTime: m.time,
    updatedAt: now,
  };
}

export function rowToTransfer(r: TransferRow): Transfer {
  return {
    id: r.id,
    fromAccountId: r.fromAccountId,
    toAccountId: r.toAccountId,
    amount: pesosFromMinor(r.amountMinor),
    note: r.note,
    date: r.transactionDate,
    time: r.transactionTime,
  };
}

/** Campos editables de una transferencia, validados (decisión 0016). */
export function transferPatch(t: NewTransfer, now: string) {
  const problem = transferProblem(t);
  if (problem) throw new RangeError(problem);
  return {
    fromAccountId: t.fromAccountId,
    toAccountId: t.toAccountId,
    amountMinor: pesosToMinor(t.amount),
    note: t.note,
    transactionDate: t.date,
    transactionTime: t.time,
    updatedAt: now,
  };
}

export function transferToRow(t: NewTransfer, id: string, now: string): TransferRow {
  return { id, currencyCode: 'COP', createdAt: now, deletedAt: null, ...transferPatch(t, now) };
}
