// SPIKE: pantalla de diagnóstico de la prueba de compatibilidad (odd/tasks/spike-compatibilidad.md).
import { count } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as Crypto from 'expo-crypto';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { openEncryptedDatabase, type OpenedDatabase } from '@/db/client';
import { getOrCreateDatabaseKey } from '@/db/key';
import migrations from '@/db/migrations/migrations';
import { spikeMovements } from '@/db/schema';

import { uiStorage } from './storage';

const LAUNCHES_KEY = 'spike.launches';

// Se cuenta una vez por carga del JS (al abrir la app), no por render.
const launches = (uiStorage.getNumber(LAUNCHES_KEY) ?? 0) + 1;
uiStorage.set(LAUNCHES_KEY, launches);

function Row({ label, value, ok }: { label: string; value: string; ok?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{ok === undefined ? '•' : ok ? '✅' : '❌'} {label}</Text>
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

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>LESS · spike</Text>
      <Row label="MMKV: aperturas de la app" value={String(launches)} ok />
      {openError ? <Row label="Base de datos" value={openError} ok={false} /> : null}
      {opened ? <DatabaseChecks opened={opened} /> : !openError ? <Row label="Base de datos" value="abriendo…" /> : null}
    </ScrollView>
  );
}

function DatabaseChecks({ opened }: { opened: OpenedDatabase }) {
  const { success, error } = useMigrations(opened.db, migrations);

  return (
    <>
      <Row label="SQLCipher (cipher_version)" value={opened.cipherVersion} ok />
      <Row label="Migraciones" value={error ? error.message : success ? 'aplicadas' : 'aplicando…'} ok={error ? false : success || undefined} />
      {success ? <RowCount opened={opened} /> : null}
    </>
  );
}

function RowCount({ opened }: { opened: OpenedDatabase }) {
  const { data } = useLiveQuery(opened.db.select({ total: count() }).from(spikeMovements));
  const total = data[0]?.total;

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

  return <Row label="Escritura y lectura (filas)" value={total === undefined ? '…' : String(total)} ok={(total ?? 0) > 0} />;
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 64, gap: 16 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  row: { gap: 4 },
  label: { fontSize: 16, fontWeight: '600' },
  value: { fontSize: 14, color: '#444' },
});
