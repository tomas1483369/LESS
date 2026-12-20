// SPIKE: pantalla de diagnóstico de la prueba de compatibilidad (odd/tasks/spike-compatibilidad.md).
import { count, desc } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as Crypto from 'expo-crypto';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, type ListRenderItem } from 'react-native';

import { openEncryptedDatabase, type OpenedDatabase } from '@/db/client';
import { getOrCreateDatabaseKey } from '@/db/key';
import migrations from '@/db/migrations/migrations';
import { spikeMovements } from '@/db/schema';

import { uiStorage } from './storage';

const LAUNCHES_KEY = 'spike.launches';
const SEED_TARGET = 5000;
const SEED_CHUNK = 500;
const ROW_HEIGHT = 64;

// Se cuenta una vez por carga del JS (al abrir la app), no por render.
const launches = (uiStorage.getNumber(LAUNCHES_KEY) ?? 0) + 1;
uiStorage.set(LAUNCHES_KEY, launches);

const cop = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

type Movement = typeof spikeMovements.$inferSelect;

function Row({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>
        {ok === undefined ? '•' : ok ? '✅' : '❌'} {label}
      </Text>
      <Text style={styles.value} selectable>
        {value}
      </Text>
    </View>
  );
}

export function SpikeScreen() {
  const [opened, setOpened] = useState<OpenedDatabase | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  useEffect(() => {
    getOrCreateDatabaseKey()
      .then((key) => setOpened(openEncryptedDatabase(key)))
      .catch((e: unknown) => setOpenError(e instanceof Error ? e.message : String(e)));
  }, []);

  const header = (
    <View style={styles.header}>
      <Text style={styles.title}>LESS · spike</Text>
      <Row label="MMKV: aperturas de la app" value={String(launches)} ok />
      {openError ? <Row label="Base de datos" value={openError} ok={false} /> : null}
      {!opened && !openError ? <Row label="Base de datos" value="abriendo…" /> : null}
    </View>
  );

  if (!opened) return <View style={styles.screen}>{header}</View>;
  return <DatabaseChecks opened={opened} header={header} />;
}

function DatabaseChecks({ opened, header }: { opened: OpenedDatabase; header: React.ReactNode }) {
  const { success, error } = useMigrations(opened.db, migrations);

  if (!success) {
    return (
      <View style={styles.screen}>
        {header}
        <Row label="Migraciones" value={error ? error.message : 'aplicando…'} ok={error ? false : undefined} />
      </View>
    );
  }
  return <MovementsList opened={opened} header={header} />;
}

const MovementRow = memo(function MovementRow({ item }: { item: Movement }) {
  return (
    <View style={styles.movement}>
      <View style={styles.movementText}>
        <Text style={styles.movementNote} numberOfLines={1}>
          {item.note}
        </Text>
        <Text style={styles.movementDate}>{item.transactionDate.slice(0, 10)}</Text>
      </View>
      <Text style={styles.movementAmount}>{cop.format(item.amountMinor / 100)}</Text>
    </View>
  );
});

const renderMovement: ListRenderItem<Movement> = ({ item }) => <MovementRow item={item} />;
const keyExtractor = (item: Movement) => item.id;
const getItemLayout = (_: ArrayLike<Movement> | null | undefined, index: number) => ({
  length: ROW_HEIGHT,
  offset: ROW_HEIGHT * index,
  index,
});

function MovementsList({ opened, header }: { opened: OpenedDatabase; header: React.ReactNode }) {
  const { data: totals } = useLiveQuery(opened.db.select({ total: count() }).from(spikeMovements));
  const { data: movements } = useLiveQuery(
    opened.db.select().from(spikeMovements).orderBy(desc(spikeMovements.transactionDate)),
  );
  const total = totals[0]?.total;

  const [seedInfo, setSeedInfo] = useState<string | null>(null);
  const [queryInfo, setQueryInfo] = useState<string | null>(null);
  const seedEndedAt = useRef<number | null>(null);

  // Una fila inicial para la prueba de escritura y lectura (T3).
  useEffect(() => {
    if (total !== 0) return;
    const now = new Date().toISOString();
    opened.db
      .insert(spikeMovements)
      .values({
        id: Crypto.randomUUID(),
        amountMinor: 1250000,
        currencyCode: 'COP',
        note: 'Movimiento de prueba',
        transactionDate: now,
        createdAt: now,
      })
      .run();
  }, [opened, total]);

  // Tiempo desde que termina la siembra hasta que la consulta en vivo entrega las filas.
  useEffect(() => {
    if (seedEndedAt.current === null || movements.length < SEED_TARGET) return;
    const ms = performance.now() - seedEndedAt.current;
    seedEndedAt.current = null;
    setQueryInfo(`${movements.length} filas en ${ms.toFixed(0)} ms`);
  }, [movements.length]);

  const seed = useCallback(() => {
    const missing = SEED_TARGET - (total ?? 0);
    if (missing <= 0) return;
    const start = performance.now();
    const base = Date.now();
    opened.sqlite.withTransactionSync(() => {
      for (let done = 0; done < missing; done += SEED_CHUNK) {
        const size = Math.min(SEED_CHUNK, missing - done);
        const rows = Array.from({ length: size }, (_, i) => {
          const n = done + i;
          const date = new Date(base - n * 3_600_000).toISOString();
          return {
            id: Crypto.randomUUID(),
            amountMinor: (1000 + ((n * 7919) % 500_000)) * 100,
            currencyCode: 'COP',
            note: `Movimiento ${n + 1} · ${['Mercado', 'Transporte', 'Arriendo', 'Café', 'Servicios'][n % 5]}`,
            transactionDate: date,
            createdAt: date,
          };
        });
        opened.db.insert(spikeMovements).values(rows).run();
      }
    });
    seedEndedAt.current = performance.now();
    setSeedInfo(`${missing} filas insertadas en ${(seedEndedAt.current - start).toFixed(0)} ms`);
  }, [opened, total]);

  const listHeader = (
    <View style={styles.header}>
      {header}
      <Row label="SQLCipher (cipher_version)" value={opened.cipherVersion} ok />
      <Row label="Migraciones" value="aplicadas" ok />
      <Row label="Escritura y lectura (filas)" value={total === undefined ? '…' : String(total)} ok={(total ?? 0) > 0} />
      <Pressable style={styles.button} onPress={seed} disabled={(total ?? 0) >= SEED_TARGET}>
        <Text style={styles.buttonText}>
          {(total ?? 0) >= SEED_TARGET ? `Hay ${total} movimientos` : `Sembrar hasta ${SEED_TARGET} movimientos`}
        </Text>
      </Pressable>
      {seedInfo ? <Row label="Siembra (transacción)" value={seedInfo} /> : null}
      {queryInfo ? <Row label="Consulta en vivo tras sembrar" value={queryInfo} /> : null}
    </View>
  );

  return (
    <FlatList
      style={styles.screen}
      data={movements}
      renderItem={renderMovement}
      keyExtractor={keyExtractor}
      getItemLayout={getItemLayout}
      ListHeaderComponent={listHeader}
      initialNumToRender={15}
      windowSize={11}
      testID="spike-movements"
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { padding: 24, paddingTop: 48, gap: 16 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  row: { gap: 4 },
  label: { fontSize: 16, fontWeight: '600' },
  value: { fontSize: 14, color: '#444' },
  button: { backgroundColor: '#1f1f1f', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  movement: {
    height: ROW_HEIGHT,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
  },
  movementText: { flex: 1, gap: 2 },
  movementNote: { fontSize: 15 },
  movementDate: { fontSize: 12, color: '#777' },
  movementAmount: { fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
