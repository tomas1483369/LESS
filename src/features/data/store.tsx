// Datos reales de LESS sobre la base cifrada (SQLCipher + Drizzle). Reemplaza al store de ejemplo
// con la misma forma, para que las pantallas solo cambien el import (odd/tasks/modelo-datos.md).
import { and, asc, desc, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as Crypto from 'expo-crypto';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { File, Paths } from 'expo-file-system';

import { DATABASE_NAME, DatabaseKeyMismatchError, openEncryptedDatabase, type OpenedDatabase } from '@/db/client';
import { getOrCreateDatabaseKey } from '@/db/key';
import migrations from '@/db/migrations/migrations';
import {
  accounts as accountsTable,
  budgets as budgetsTable,
  categories as categoriesTable,
  goalContributions as goalContributionsTable,
  goals as goalsTable,
  wishes as wishesTable,
  movements as movementsTable,
  transfers as transfersTable,
} from '@/db/schema';
import { seedIfEmpty } from '@/db/seed';
import {
  exportEncryptedBackup,
  readBackupSummary,
  restoreEncryptedBackup,
  type BackupSummary,
} from '@/db/backup';
import { monthKey, type BudgetEntry } from '@/domain/budgets';
import { categoryNameProblem } from '@/domain/categories';
import { currentYearMonth , localISODate } from '@/domain/dates';
import {
  accountBalance,
  openingBalanceFor,
  pesosFromMinor,
  pesosToMinor,
  signedPesosFromMinor,
  signedPesosToMinor,
  totalBalance,
} from '@/domain/ledger';


import {
  movementPatch,
  movementToRow,
  rowToAccount,
  rowToCategory,
  rowToMovement,
  rowToTransfer,
  transferPatch,
  transferToRow,
} from './mappers';
import type {
  Account,
  AccountInput,
  Category,
  CategoryInput,
  Goal,
  GoalContribution,
  GoalInput,
  Movement,
  NewMovement,
  NewTransfer,
  Transfer,
  Wish,
  WishInput,
} from './types';

export type {
  Account,
  AccountInput,
  Category,
  CategoryInput,
  Goal,
  GoalContribution,
  GoalInput,
  Movement,
  NewMovement,
  NewTransfer,
  Transfer,
  Wish,
  WishInput,
} from './types';

type DataStore = {
  accounts: Account[];
  categories: Category[];
  movements: Movement[];
  /** Transferencias entre cuentas propias (decisión 0016), de la más reciente a la más antigua. */
  transfers: Transfer[];
  addTransfer: (t: NewTransfer) => Transfer;
  /** Límites mensuales por categoría, con el mes desde el que rige cada valor (decisión 0023). */
  budgets: BudgetEntry[];
  /** Fija (pesos enteros) o quita (null) el límite de una categoría desde el mes actual. */
  setBudget: (categoryId: string, pesos: number | null) => void;
  /** Metas de ahorro activas (decisión 0026) y sus aportes, del más reciente al más antiguo. */
  goals: Goal[];
  goalContributions: GoalContribution[];
  addGoal: (input: GoalInput) => Goal;
  updateGoal: (id: string, input: GoalInput) => void;
  /** Archiva una meta (borrado lógico); sus aportes se conservan. */
  archiveGoal: (id: string) => void;
  /** Aporte (pesos > 0) o retiro (pesos < 0) a una meta, con fecha de hoy. */
  addContribution: (goalId: string, pesos: number, note?: string) => void;
  removeContribution: (id: string) => void;
  /** Lista de deseos (decisión 0027), la más reciente primero. */
  wishes: Wish[];
  /** Devuelve el id del deseo nuevo. */
  addWish: (input: WishInput) => string;
  updateWish: (id: string, input: WishInput) => void;
  /** Cambia el estado: 'bought' (lo compré), 'dropped' (ya no lo quiero) o 'wanted' (lo quiero otra vez). */
  setWishStatus: (id: string, status: Wish['status']) => void;
  removeWish: (id: string) => void;
  updateTransfer: (id: string, t: NewTransfer) => void;
  /** Borrado lógico. */
  removeTransfer: (id: string) => void;
  balanceOf: (accountId: string) => number;
  total: number;
  addMovement: (m: NewMovement) => Movement;
  /** Corrige un movimiento existente (conserva su id y su fecha de creación). */
  updateMovement: (id: string, m: NewMovement) => void;
  /** Borrado lógico (deleted_at): se puede deshacer con `restoreMovement`. */
  removeMovement: (id: string) => void;
  restoreMovement: (m: Movement) => void;
  /** El último movimiento registrado, para ofrecer «Deshacer». */
  justAdded: Movement | null;
  dismissJustAdded: () => void;
  /** Crea una cuenta con su saldo actual. */
  addAccount: (input: AccountInput) => Account;
  /** Edita una cuenta; el saldo actual se guarda como saldo inicial calculado (decisión 0014). */
  updateAccount: (id: string, input: AccountInput) => void;
  /** Movimientos (no borrados) de una cuenta. */
  movementCountOf: (accountId: string) => number;
  /**
   * Archiva una cuenta sin movimientos y con saldo $0 (para que el total no cambie en silencio).
   * Si no se puede, dice por qué.
   */
  archiveAccount: (id: string) => 'archived' | 'has-movements' | 'has-balance';
  /** Crea una categoría; lanza un error si el nombre no sirve. */
  addCategory: (type: 'expense' | 'income', input: CategoryInput) => Category;
  updateCategory: (id: string, input: CategoryInput) => void;
  /** Movimientos (no borrados) de una categoría. */
  categoryUseCount: (categoryId: string) => number;
  /** Archiva una categoría sin movimientos. Devuelve false si tiene movimientos. */
  archiveCategory: (id: string) => boolean;
  /** Copia cifrada completa en `path` (decisión 0017). */
  exportBackup: (path: string, password: string, appVersion: string) => BackupSummary;
  /** Resumen de una copia sin tocar los datos; falla con la contraseña incorrecta. */
  readBackup: (path: string, password: string) => BackupSummary;
  /** Reemplaza todos los datos por los de la copia (todo o nada) y recarga las pantallas. */
  restoreBackup: (path: string, password: string) => BackupSummary;
  /**
   * Arranque limpio: borra todos los movimientos y transferencias (también los archivados) y deja
   * los saldos de las cuentas en $0. Conserva cuentas, categorías y diseños. En una transacción.
   */
  clearActivity: () => void;
};

const DataStoreContext = createContext<DataStore | null>(null);

type ProviderProps = { children: ReactNode; onReady?: () => void };

export function DataStoreProvider({ children, onReady }: ProviderProps) {
  const [opened, setOpened] = useState<OpenedDatabase | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [keyMismatch, setKeyMismatch] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    getOrCreateDatabaseKey()
      .then((key) => setOpened(openEncryptedDatabase(key)))
      .catch((e: unknown) => {
        setKeyMismatch(e instanceof DatabaseKeyMismatchError);
        setError(e instanceof Error ? e.message : String(e));
      });
  }, [attempt]);

  useEffect(() => {
    if (error) onReady?.();
  }, [error, onReady]);

  // Aparta la base que no abre (no la borra) y vuelve a intentar con una base nueva, para poder
  // restaurar la copia de seguridad.
  const setAsideAndStartFresh = useCallback(async () => {
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    try {
      for (const suffix of ['', '-wal', '-shm']) {
        const f = new File(Paths.document, 'SQLite', `${DATABASE_NAME}${suffix}`);
        if (f.exists) await f.move(new File(Paths.document, 'SQLite', `${DATABASE_NAME}.no-abre-${stamp}${suffix}`));
      }
    } catch {
      setError('No se pudieron apartar los datos. Cierra LESS y vuelve a intentarlo.');
      return;
    }
    setError(null);
    setKeyMismatch(false);
    setAttempt((a) => a + 1);
  }, []);

  if (error) return <DataError message={error} onStartFresh={keyMismatch ? () => void setAsideAndStartFresh() : undefined} />;
  if (!opened) return null;
  return (
    <Migrated opened={opened} onReady={onReady}>
      {children}
    </Migrated>
  );
}

function Migrated({ opened, children, onReady }: ProviderProps & { opened: OpenedDatabase }) {
  // Tras restaurar una copia, `useLiveQuery` no se entera de las inserciones masivas en transacción
  // (hallazgo del spike): se vuelve a montar LiveStore para leer todo de nuevo.
  const [generation, setGeneration] = useState(0);
  const bumpGeneration = useCallback(() => setGeneration((g) => g + 1), []);
  const { success, error } = useMigrations(opened.db, migrations);
  // seedIfEmpty es idempotente (solo actúa si no hay categorías), así que es seguro calcularlo aquí.
  const seed = useMemo(() => {
    if (!success) return null;
    try {
      seedIfEmpty(opened);
      return { error: null };
    } catch (e: unknown) {
      return { error: e instanceof Error ? e.message : String(e) };
    }
  }, [success, opened]);
  const seedError = seed?.error ?? null;
  const seeded = seed !== null && seed.error === null;

  const failure = error?.message ?? seedError;
  useEffect(() => {
    if (failure) onReady?.();
  }, [failure, onReady]);

  if (failure) return <DataError message={failure} />;
  if (!seeded) return null;
  return (
    <LiveStore key={generation} opened={opened} onReady={onReady} onReplaced={bumpGeneration}>
      {children}
    </LiveStore>
  );
}

function LiveStore({
  opened,
  children,
  onReady,
  onReplaced,
}: ProviderProps & { opened: OpenedDatabase; onReplaced: () => void }) {
  const { db, sqlite } = opened;

  const { data: accountRows, updatedAt: accountsAt } = useLiveQuery(
    db.select().from(accountsTable).where(isNull(accountsTable.deletedAt)).orderBy(asc(accountsTable.sortOrder)),
  );
  const { data: categoryRows } = useLiveQuery(
    db.select().from(categoriesTable).where(isNull(categoriesTable.deletedAt)).orderBy(asc(categoriesTable.sortOrder)),
  );
  const { data: movementRows } = useLiveQuery(
    db
      .select()
      .from(movementsTable)
      .where(isNull(movementsTable.deletedAt))
      .orderBy(desc(movementsTable.transactionDate), desc(movementsTable.transactionTime), desc(movementsTable.createdAt)),
  );

  const { data: transferRows } = useLiveQuery(
    db
      .select()
      .from(transfersTable)
      .where(isNull(transfersTable.deletedAt))
      .orderBy(desc(transfersTable.transactionDate), desc(transfersTable.transactionTime), desc(transfersTable.createdAt)),
  );

  const { data: budgetRows } = useLiveQuery(db.select().from(budgetsTable).where(isNull(budgetsTable.deletedAt)));

  const { data: goalRows } = useLiveQuery(
    db.select().from(goalsTable).where(isNull(goalsTable.deletedAt)).orderBy(asc(goalsTable.sortOrder), asc(goalsTable.createdAt)),
  );
  const { data: contributionRows } = useLiveQuery(
    db
      .select()
      .from(goalContributionsTable)
      .where(isNull(goalContributionsTable.deletedAt))
      .orderBy(desc(goalContributionsTable.contributionDate), desc(goalContributionsTable.createdAt)),
  );

  const { data: wishRows } = useLiveQuery(
    db.select().from(wishesTable).where(isNull(wishesTable.deletedAt)).orderBy(desc(wishesTable.createdAt)),
  );

  const accounts = useMemo(() => accountRows.map(rowToAccount), [accountRows]);
  const categories = useMemo(() => categoryRows.map(rowToCategory), [categoryRows]);
  const movements = useMemo(() => movementRows.map(rowToMovement), [movementRows]);
  const transfers = useMemo(() => transferRows.map(rowToTransfer), [transferRows]);
  const budgets = useMemo<BudgetEntry[]>(
    () =>
      budgetRows
        // Solo los de categorías activas (por si quedó alguno de una categoría archivada antes de esta corrección).
        .filter((b) => categoryRows.some((c) => c.id === b.categoryId && c.deletedAt === null))
        .map((b) => ({
        categoryId: b.categoryId,
        fromMonth: b.fromMonth,
        amount: b.amountMinor === null ? null : pesosFromMinor(b.amountMinor),
      })),
    [budgetRows, categoryRows],
  );

  const goals = useMemo<Goal[]>(
    () =>
      goalRows.map((g) => ({
        id: g.id,
        name: g.name,
        icon: g.icon as Goal['icon'],
        tone: g.tone as Goal['tone'],
        target: pesosFromMinor(g.targetMinor),
        deadline: g.deadline,
      })),
    [goalRows],
  );
  const goalContributions = useMemo<GoalContribution[]>(
    () =>
      contributionRows.map((c) => ({
        id: c.id,
        goalId: c.goalId,
        amount: signedPesosFromMinor(c.amountMinor),
        date: c.contributionDate,
        note: c.note,
      })),
    [contributionRows],
  );

  const addGoal = useCallback(
    (input: GoalInput) => {
      const now = new Date().toISOString();
      const row = {
        id: Crypto.randomUUID(),
        name: input.name.trim(),
        icon: input.icon,
        tone: input.tone,
        targetMinor: pesosToMinor(input.target),
        deadline: input.deadline,
        sortOrder: goalRows.length,
        createdAt: now,
        updatedAt: now,
      };
      db.insert(goalsTable).values(row).run();
      return { id: row.id, ...input, name: row.name };
    },
    [db, goalRows.length],
  );
  const updateGoal = useCallback(
    (id: string, input: GoalInput) => {
      db.update(goalsTable)
        .set({
          name: input.name.trim(),
          icon: input.icon,
          tone: input.tone,
          targetMinor: pesosToMinor(input.target),
          deadline: input.deadline,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(goalsTable.id, id))
        .run();
    },
    [db],
  );
  const archiveGoal = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      db.update(goalsTable).set({ deletedAt: now, updatedAt: now }).where(eq(goalsTable.id, id)).run();
    },
    [db],
  );
  const addContribution = useCallback(
    (goalId: string, pesos: number, note = '') => {
      if (pesos === 0) return;
      const now = new Date().toISOString();
      db.insert(goalContributionsTable)
        .values({
          id: Crypto.randomUUID(),
          goalId,
          amountMinor: signedPesosToMinor(pesos),
          contributionDate: localISODate(),
          note: note.trim().slice(0, 300),
          createdAt: now,
          updatedAt: now,
        })
        .run();
    },
    [db],
  );
  const removeContribution = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      db.update(goalContributionsTable).set({ deletedAt: now, updatedAt: now }).where(eq(goalContributionsTable.id, id)).run();
    },
    [db],
  );

  const wishes = useMemo<Wish[]>(
    () =>
      wishRows.map((w) => ({
        id: w.id,
        name: w.name,
        price: w.priceMinor === null ? null : pesosFromMinor(w.priceMinor),
        url: w.url,
        image: w.image,
        note: w.note,
        status: w.status,
        createdAt: w.createdAt,
        decidedAt: w.decidedAt,
      })),
    [wishRows],
  );
  const wishRow = (input: WishInput) => ({
    name: input.name.trim().slice(0, 80),
    priceMinor: input.price === null ? null : pesosToMinor(input.price),
    url: input.url,
    image: input.image,
    note: input.note.trim().slice(0, 300),
  });
  const addWish = useCallback(
    (input: WishInput) => {
      const now = new Date().toISOString();
      const id = Crypto.randomUUID();
      db.insert(wishesTable).values({ id, ...wishRow(input), createdAt: now, updatedAt: now }).run();
      return id;
    },
     
    [db],
  );
  const updateWish = useCallback(
    (id: string, input: WishInput) => {
      db.update(wishesTable).set({ ...wishRow(input), updatedAt: new Date().toISOString() }).where(eq(wishesTable.id, id)).run();
    },
     
    [db],
  );
  const setWishStatus = useCallback(
    (id: string, status: Wish['status']) => {
      const now = new Date().toISOString();
      db.update(wishesTable)
        .set({ status, decidedAt: status === 'wanted' ? null : now, updatedAt: now })
        .where(eq(wishesTable.id, id))
        .run();
    },
    [db],
  );
  const removeWish = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      db.update(wishesTable).set({ deletedAt: now, updatedAt: now, image: null }).where(eq(wishesTable.id, id)).run();
    },
    [db],
  );

  const setBudget = useCallback(
    (categoryId: string, pesos: number | null) => {
      const fromMonth = monthKey(currentYearMonth());
      const amountMinor = pesos === null ? null : pesosToMinor(pesos);
      const now = new Date().toISOString();
      // Un valor por categoría y mes: si ya se cambió este mes, se corrige; si no, rige desde este mes.
      const existing = db
        .select({ id: budgetsTable.id })
        .from(budgetsTable)
        .where(and(eq(budgetsTable.categoryId, categoryId), eq(budgetsTable.fromMonth, fromMonth)))
        .get();
      if (existing) {
        db.update(budgetsTable).set({ amountMinor, updatedAt: now, deletedAt: null }).where(eq(budgetsTable.id, existing.id)).run();
      } else {
        db.insert(budgetsTable)
          .values({ id: Crypto.randomUUID(), categoryId, fromMonth, amountMinor, createdAt: now, updatedAt: now })
          .run();
      }
    },
    [db],
  );

  const ready = accountsAt !== undefined;
  useEffect(() => {
    if (ready) onReady?.();
  }, [ready, onReady]);

  const [justAdded, setJustAdded] = useState<Movement | null>(null);
  const dismissJustAdded = useCallback(() => setJustAdded(null), []);

  const balanceOf = useCallback(
    (accountId: string) =>
      accountBalance(accounts.find((a) => a.id === accountId)?.openingBalance ?? 0, movements, accountId, transfers),
    [accounts, movements, transfers],
  );

  const addMovement = useCallback(
    (m: NewMovement) => {
      const row = movementToRow(m, Crypto.randomUUID(), new Date().toISOString());
      db.insert(movementsTable).values(row).run();
      const created = rowToMovement(row);
      setJustAdded(created);
      return created;
    },
    [db],
  );

  const updateMovement = useCallback(
    (id: string, m: NewMovement) => {
      db.update(movementsTable).set(movementPatch(m, new Date().toISOString())).where(eq(movementsTable.id, id)).run();
    },
    [db],
  );

  const removeMovement = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      db.update(movementsTable)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(movementsTable.id, id), isNull(movementsTable.deletedAt)))
        .run();
    },
    [db],
  );

  const restoreMovement = useCallback(
    (m: Movement) => {
      db.update(movementsTable)
        .set({ deletedAt: null, updatedAt: new Date().toISOString() })
        .where(eq(movementsTable.id, m.id))
        .run();
    },
    [db],
  );

  const addAccount = useCallback(
    (input: AccountInput) => {
      const now = new Date().toISOString();
      const id = Crypto.randomUUID();
      const sortOrder = accountRows.reduce((max, a) => Math.max(max, a.sortOrder), -1) + 1;
      const row = {
        id,
        name: input.name.trim(),
        kind: input.kind.trim(),
        ink: input.ink,
        openingBalanceMinor: signedPesosToMinor(input.currentBalance),
        cardArt: input.cardArt,
        cardStrip: input.cardStrip,
        currencyCode: 'COP',
        sortOrder,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };
      if (!row.name) throw new Error('La cuenta necesita un nombre');
      db.insert(accountsTable).values(row).run();
      return rowToAccount(row);
    },
    [db, accountRows],
  );

  const updateAccount = useCallback(
    (id: string, input: AccountInput) => {
      const name = input.name.trim();
      if (!name) throw new Error('La cuenta necesita un nombre');
      const opening = openingBalanceFor(input.currentBalance, movements, id, transfers);
      db.update(accountsTable)
        .set({
          name,
          kind: input.kind.trim(),
          ink: input.ink,
          openingBalanceMinor: signedPesosToMinor(opening),
          cardArt: input.cardArt,
          cardStrip: input.cardStrip,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(accountsTable.id, id))
        .run();
    },
    [db, movements, transfers],
  );

  const movementCountOf = useCallback(
    (accountId: string) =>
      movements.reduce((n, m) => (m.accountId === accountId ? n + 1 : n), 0) +
      transfers.reduce((n, t) => (t.fromAccountId === accountId || t.toAccountId === accountId ? n + 1 : n), 0),
    [movements, transfers],
  );

  const archiveAccount = useCallback(
    (id: string) => {
      if (movementCountOf(id) > 0) return 'has-movements' as const;
      if (balanceOf(id) !== 0) return 'has-balance' as const;
      const now = new Date().toISOString();
      db.update(accountsTable).set({ deletedAt: now, updatedAt: now }).where(eq(accountsTable.id, id)).run();
      return 'archived' as const;
    },
    [db, movementCountOf, balanceOf],
  );

  const addTransfer = useCallback(
    (t: NewTransfer) => {
      const row = transferToRow(t, Crypto.randomUUID(), new Date().toISOString());
      db.insert(transfersTable).values(row).run();
      return rowToTransfer(row);
    },
    [db],
  );

  const updateTransfer = useCallback(
    (id: string, t: NewTransfer) => {
      db.update(transfersTable).set(transferPatch(t, new Date().toISOString())).where(eq(transfersTable.id, id)).run();
    },
    [db],
  );

  const removeTransfer = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      db.update(transfersTable)
        .set({ deletedAt: now, updatedAt: now })
        .where(and(eq(transfersTable.id, id), isNull(transfersTable.deletedAt)))
        .run();
    },
    [db],
  );

  const addCategory = useCallback(
    (type: 'expense' | 'income', input: CategoryInput) => {
      const problem = categoryNameProblem(input.name, type, categories);
      if (problem) throw new Error(problem);
      const now = new Date().toISOString();
      const sortOrder = categoryRows.filter((c) => c.type === type).reduce((max, c) => Math.max(max, c.sortOrder), -1) + 1;
      const row = {
        id: Crypto.randomUUID(),
        name: input.name.trim(),
        icon: input.icon,
        tone: input.tone,
        type,
        isFavorite: input.isFavorite,
        sortOrder,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };
      db.insert(categoriesTable).values(row).run();
      return rowToCategory(row);
    },
    [db, categories, categoryRows],
  );

  const updateCategory = useCallback(
    (id: string, input: CategoryInput) => {
      const current = categories.find((c) => c.id === id);
      if (!current) throw new Error('La categoría ya no existe');
      const problem = categoryNameProblem(input.name, current.type, categories, id);
      if (problem) throw new Error(problem);
      db.update(categoriesTable)
        .set({
          name: input.name.trim(),
          icon: input.icon,
          tone: input.tone,
          isFavorite: input.isFavorite,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(categoriesTable.id, id))
        .run();
    },
    [db, categories],
  );

  const categoryUseCount = useCallback(
    (categoryId: string) => movements.reduce((n, m) => (m.categoryId === categoryId ? n + 1 : n), 0),
    [movements],
  );

  const archiveCategory = useCallback(
    (id: string) => {
      if (categoryUseCount(id) > 0) return false;
      const now = new Date().toISOString();
      sqlite.withTransactionSync(() => {
        db.update(categoriesTable).set({ deletedAt: now, updatedAt: now }).where(eq(categoriesTable.id, id)).run();
        // Sin categoría no hay presupuesto: si no, seguiría sumando al total sin poder editarse.
        db.update(budgetsTable).set({ deletedAt: now, updatedAt: now }).where(eq(budgetsTable.categoryId, id)).run();
      });
      return true;
    },
    [db, sqlite, categoryUseCount],
  );

  const exportBackup = useCallback(
    (path: string, password: string, appVersion: string) => exportEncryptedBackup(sqlite, path, password, appVersion),
    [sqlite],
  );

  const readBackup = useCallback((path: string, password: string) => readBackupSummary(sqlite, path, password), [sqlite]);

  const restoreBackup = useCallback(
    (path: string, password: string) => {
      const summary = restoreEncryptedBackup(sqlite, path, password);
      onReplaced();
      return summary;
    },
    [sqlite, onReplaced],
  );

  const clearActivity = useCallback(() => {
    sqlite.withTransactionSync(() => {
      db.delete(transfersTable).run();
      db.delete(movementsTable).run();
      db.update(accountsTable).set({ openingBalanceMinor: 0, updatedAt: new Date().toISOString() }).run();
    });
    // Borrado masivo en transacción: hay que volver a montar las consultas en vivo.
    onReplaced();
  }, [db, sqlite, onReplaced]);

  const value = useMemo<DataStore>(
    () => ({
      accounts,
      categories,
      movements,
      balanceOf,
      total: totalBalance(accounts, movements, transfers),
      transfers,
      addTransfer,
      updateTransfer,
      removeTransfer,
      budgets,
      setBudget,
      goals,
      goalContributions,
      addGoal,
      updateGoal,
      archiveGoal,
      addContribution,
      removeContribution,
      wishes,
      addWish,
      updateWish,
      setWishStatus,
      removeWish,
      addMovement,
      updateMovement,
      removeMovement,
      restoreMovement,
      justAdded,
      dismissJustAdded,
      addAccount,
      updateAccount,
      movementCountOf,
      archiveAccount,
      exportBackup,
      readBackup,
      restoreBackup,
      clearActivity,
      addCategory,
      updateCategory,
      categoryUseCount,
      archiveCategory,
    }),
    [
      accounts,
      categories,
      movements,
      transfers,
      addTransfer,
      updateTransfer,
      removeTransfer,
      budgets,
      setBudget,
      goals,
      goalContributions,
      addGoal,
      updateGoal,
      archiveGoal,
      addContribution,
      removeContribution,
      wishes,
      addWish,
      updateWish,
      setWishStatus,
      removeWish,
      balanceOf,
      addMovement,
      updateMovement,
      removeMovement,
      restoreMovement,
      justAdded,
      dismissJustAdded,
      addAccount,
      updateAccount,
      movementCountOf,
      archiveAccount,
      exportBackup,
      readBackup,
      restoreBackup,
      clearActivity,
      addCategory,
      updateCategory,
      categoryUseCount,
      archiveCategory,
    ],
  );

  if (!ready) return null;
  return <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>;
}

/** Si la base no abre (por ejemplo, sin cifrado), LESS no muestra datos ni deja registrar. */
function DataError({ message, onStartFresh }: { message: string; onStartFresh?: () => void }) {
  return (
    <View style={styles.error}>
      <Text style={styles.errorTitle}>No se pudo abrir tus datos</Text>
      <Text style={styles.errorBody} selectable>
        {message}
      </Text>
      {onStartFresh ? (
        <>
          <Text style={styles.errorBody}>
            Pasa si los datos vienen de otro teléfono. Puedes apartarlos (no se borran) y empezar con LESS vacía; después
            restaura tu copia de seguridad desde Más → Copia de seguridad.
          </Text>
          <Pressable onPress={onStartFresh} accessibilityRole="button" style={styles.errorButton}>
            <Text style={styles.errorButtonText}>Apartar y empezar de cero</Text>
          </Pressable>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  error: { flex: 1, padding: 24, justifyContent: 'center', gap: 8 },
  errorTitle: { fontSize: 20, fontWeight: '700' },
  errorBody: { fontSize: 14 },
  errorButton: { marginTop: 16, minHeight: 48, borderRadius: 16, backgroundColor: '#2A2F3A', alignItems: 'center', justifyContent: 'center' },
  errorButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});

export function useDataStore(): DataStore {
  const store = useContext(DataStoreContext);
  if (!store) throw new Error('useDataStore debe usarse dentro de DataStoreProvider');
  return store;
}
