import Constants from 'expo-constants';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGoBack } from '@/features/navigation/useGoBack';
import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { ConfirmSheet } from '@/design/components/ConfirmSheet';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { fontFamily, radius, space, typeScale } from '@/design/tokens';
import { fileUriToPath, type BackupSummary } from '@/db/backup';
import { BackupError, MIN_PASSWORD_LENGTH } from '@/domain/backup';
import { localISODate } from '@/domain/dates';
import { MORE_SAMPLE_GOALS, MORE_SAMPLE_WISHES, SAMPLE_BUDGETS, SAMPLE_GOALS, SAMPLE_NOTE, SAMPLE_WISHES, sampleMovements } from '@/features/dev/sampleData';
import { useDataStore } from '@/features/data/store';
import { markBackupDone } from './backupReminderPrefs';

type Status = { tone: 'muted' | 'error' | 'income'; text: string } | null;

function errorText(e: unknown): string {
  if (e instanceof BackupError) return e.message;
  return 'Algo salió mal. Intenta de nuevo.';
}

const dateTime = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short' });

/** Exportar y restaurar la copia de seguridad cifrada (decisión 0017). */
export function BackupScreen() {
  const goBack = useGoBack('/mas');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const store = useDataStore();
  const { exportBackup, readBackup, restoreBackup, clearActivity, movements, transfers, categories, accounts, addMovement } = store;
  const [sampleStatus, setSampleStatus] = useState<string | null>(null);
  // Solo en desarrollo: llena todas las pantallas (movimientos, transferencias, presupuestos, metas y deseos).
  const loadSample = () => {
    const sample = sampleMovements(categories, accounts.map((a) => a.id), new Date());
    for (const m of sample) addMovement(m);
    if (accounts.length >= 2) {
      const today = new Date();
      for (let back = 2; back >= 0; back--) {
        const d = new Date(today.getFullYear(), today.getMonth() - back, Math.min(5, today.getDate()));
        store.addTransfer({ fromAccountId: accounts[1].id, toAccountId: accounts[0].id, amount: 300_000, note: SAMPLE_NOTE, date: localISODate(d), time: '10:00' });
      }
    }
    for (const b of SAMPLE_BUDGETS) {
      const c = categories.find((x) => x.name === b.category && x.type === 'expense');
      if (c) store.setBudget(c.id, b.pesos);
    }
    for (const g of SAMPLE_GOALS) {
      const deadline = g.monthsAhead ? localISODate(new Date(new Date().getFullYear(), new Date().getMonth() + g.monthsAhead, 1)) : null;
      const goal = store.addGoal({ name: g.name, icon: g.icon, tone: g.tone, target: g.target, deadline });
      for (const p of g.deposits) store.addContribution(goal.id, p, SAMPLE_NOTE);
    }
        for (const w of SAMPLE_WISHES) {
      const id = store.addWish({ name: w.name, price: w.price, url: w.url, image: null, note: w.note });
      if (w.status !== 'wanted') store.setWishStatus(id, w.status);
    }
    setSampleStatus('Listo: datos de ejemplo en todas las pantallas (movimientos, presupuestos, metas y deseos).');
  };
  // Solo en desarrollo: más metas y una lista de deseos con fotos (reemplaza los deseos actuales).
  const loadGoalsAndWishes = async () => {
    setSampleStatus('Agregando metas y bajando las fotos de los deseos…');
    for (const g of MORE_SAMPLE_GOALS) {
      if (store.goals.some((x) => x.name === g.name)) continue;
      const deadline = g.monthsAhead ? localISODate(new Date(new Date().getFullYear(), new Date().getMonth() + g.monthsAhead, 1)) : null;
      const goal = store.addGoal({ name: g.name, icon: g.icon, tone: g.tone, target: g.target, deadline });
      for (const p of g.deposits) store.addContribution(goal.id, p, SAMPLE_NOTE);
    }
    for (const w of store.wishes) store.removeWish(w.id);
    for (const w of MORE_SAMPLE_WISHES) {
      let image: string | null = null;
      try {
        const file = await File.downloadFileAsync(w.image, new File(Paths.cache, `deseo-${w.name.replace(/\W/g, '')}.png`), { idempotent: true });
        image = `data:image/png;base64,${await file.base64()}`;
        file.delete();
      } catch {
        image = null;
      }
      const id = store.addWish({ name: w.name, price: w.price, url: w.url, image, note: w.note });
      if (w.status !== 'wanted') store.setWishStatus(id, w.status);
    }
    setSampleStatus('Listo: metas y deseos de ejemplo.');
  };

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<Status>(null);
  const [awaitingSave, setAwaitingSave] = useState(false);

  const [pickedPath, setPickedPath] = useState<string | null>(null);
  const [pickedName, setPickedName] = useState('');
  const [restorePassword, setRestorePassword] = useState('');
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState<BackupSummary | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<Status>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);
  const [clearStatus, setClearStatus] = useState<Status>(null);

  const clear = () => {
    try {
      clearActivity();
      setClearStatus({ tone: 'income', text: 'Listo: LESS quedó sin movimientos. Ahora pon tus saldos reales en cada cuenta (Billetera → la cuenta → Saldo actual).' });
    } catch {
      setClearStatus({ tone: 'error', text: 'No se pudo borrar. Tus datos no cambiaron.' });
    }
  };

  const tooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirm.length > 0 && confirm !== password;
  const canExport = password.length >= MIN_PASSWORD_LENGTH && confirm === password && !exporting;

  const doExport = async () => {
    Keyboard.dismiss();
    setExporting(true);
    setExportStatus({ tone: 'muted', text: 'Cifrando tus datos… puede tardar unos segundos.' });
    try {
      // Dejar que se pinte «Cifrando…» antes del trabajo nativo (bloquea el hilo de JS unos segundos).
      await new Promise((r) => setTimeout(r, 50));
      const out = new File(Paths.cache, `LESS-respaldo-${localISODate()}.less`);
      if (out.exists) out.delete();
      const started = Date.now();
      const summary = exportBackup(fileUriToPath(out.uri), password, Constants.expoConfig?.version ?? 'desconocida');
      const seconds = ((Date.now() - started) / 1000).toFixed(1);
      await Sharing.shareAsync(out.uri, { mimeType: 'application/octet-stream', dialogTitle: 'Guardar copia de LESS' });
      setPassword('');
      setConfirm('');
      // Compartir no dice si se guardó o se canceló: el recordatorio se reinicia solo cuando confirmas.
      setAwaitingSave(true);
      setExportStatus({
        tone: 'income',
        text: `Copia lista en ${seconds} s: ${summary.counts.movements} movimientos y ${summary.counts.accounts} cuentas. Guárdala en Drive y no olvides la contraseña.`,
      });
    } catch (e) {
      setExportStatus({ tone: 'error', text: errorText(e) });
    } finally {
      setExporting(false);
    }
  };

  const pick = async () => {
    setRestoreStatus(null);
    setOpened(null);
    const res = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
    if (res.canceled) return;
    const asset = res.assets[0];
    setPickedPath(fileUriToPath(asset.uri));
    setPickedName(asset.name);
  };

  const openBackup = async () => {
    if (!pickedPath) return;
    Keyboard.dismiss();
    setOpening(true);
    setRestoreStatus({ tone: 'muted', text: 'Abriendo la copia…' });
    try {
      await new Promise((r) => setTimeout(r, 50));
      setOpened(readBackup(pickedPath, restorePassword));
      setRestoreStatus(null);
    } catch (e) {
      setRestoreStatus({ tone: 'error', text: errorText(e) });
    } finally {
      setOpening(false);
    }
  };

  const restore = () => {
    if (!opened || !pickedPath) return;
    try {
      restoreBackup(pickedPath, restorePassword);
      setOpened(null);
      setPickedPath(null);
      setRestorePassword('');
      setRestoreStatus({ tone: 'income', text: 'Listo: tus datos se restauraron desde la copia.' });
    } catch {
      setRestoreStatus({ tone: 'error', text: 'No se pudo restaurar. Tus datos actuales no cambiaron.' });
    }
  };

  const field = { backgroundColor: colors.surface, borderColor: colors.hairline };
  const input = [styles.input, { color: colors.ink }];

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => goBack()} />
        <Text variant="heading" accessibilityRole="header">
          Copia de seguridad
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.note, field]}>
          <Icon name="shield" size={20} />
          <Text variant="bodyRegular" style={styles.flex}>
            La copia va cifrada con una contraseña que solo tú sabes. Guárdala en Google Drive para recuperar tus datos si
            cambias o pierdes el teléfono. Sin la contraseña no se puede abrir.
          </Text>
        </View>

        {/* Exportar */}
        <Text variant="title" accessibilityRole="header" style={styles.section}>
          Crear copia
        </Text>
        <View style={[styles.box, field]}>
          <Text variant="caption" tone="muted">
            Contraseña (mínimo {MIN_PASSWORD_LENGTH} caracteres)
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="newPassword"
            accessibilityLabel="Contraseña de la copia"
            style={input}
          />
        </View>
        <View style={[styles.box, field]}>
          <Text variant="caption" tone="muted">
            Repite la contraseña
          </Text>
          <TextInput
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Repite la contraseña"
            style={input}
          />
        </View>
        {tooShort || mismatch ? (
          <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
            {tooShort ? `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres.` : 'Las contraseñas no coinciden.'}
          </Text>
        ) : null}
        <PrimaryButton label={exporting ? 'Cifrando…' : 'Crear y compartir copia'} onPress={doExport} disabled={!canExport} />
        {exporting ? <ActivityIndicator color={colors.ink} /> : null}
        {exportStatus ? (
          <Text variant="caption" tone={exportStatus.tone} accessibilityLiveRegion="polite">
            {exportStatus.text}
          </Text>
        ) : null}
        {awaitingSave ? (
          <View style={styles.pick}>
            <TextButton
              label="Ya la guardé"
              onPress={() => {
                markBackupDone();
                setAwaitingSave(false);
                setExportStatus({ tone: 'income', text: 'Listo. Te recordaremos la próxima copia en 3 meses.' });
              }}
            />
          </View>
        ) : null}

        {/* Restaurar */}
        <Text variant="title" accessibilityRole="header" style={styles.section}>
          Restaurar
        </Text>
        <Text variant="bodyRegular" tone="muted">
          Reemplaza todos los datos de este teléfono por los de la copia.
        </Text>
        <View style={styles.pick}>
          <TextButton label={pickedPath ? `Archivo: ${pickedName}` : 'Elegir archivo de copia'} onPress={pick} />
        </View>
        {pickedPath && !opened ? (
          <>
            <View style={[styles.box, field]}>
              <Text variant="caption" tone="muted">
                Contraseña de la copia
              </Text>
              <TextInput
                value={restorePassword}
                onChangeText={setRestorePassword}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Contraseña de la copia a restaurar"
                style={input}
              />
            </View>
            <PrimaryButton
              label={opening ? 'Abriendo…' : 'Abrir copia'}
              onPress={openBackup}
              disabled={restorePassword.length === 0 || opening}
            />
          </>
        ) : null}
        {opened ? (
          <View style={[styles.summary, field]}>
            <Text variant="body" weight="bold">
              Copia del {dateTime.format(new Date(opened.createdAt))}
            </Text>
            <Text variant="bodyRegular" tone="muted">
              {opened.counts.accounts} cuentas · {opened.counts.categories} categorías · {opened.counts.movements} movimientos ·{' '}
              {opened.counts.transfers} transferencias
            </Text>
            <PrimaryButton label="Restaurar esta copia" onPress={() => setConfirmOpen(true)} />
          </View>
        ) : null}
        {restoreStatus ? (
          <Text variant="caption" tone={restoreStatus.tone} accessibilityLiveRegion="polite">
            {restoreStatus.text}
          </Text>
        ) : null}

        {/* Empezar de cero */}
        <Text variant="title" accessibilityRole="header" style={styles.section}>
          Empezar de cero
        </Text>
        <Text variant="bodyRegular" tone="muted">
          Borra todos los movimientos y transferencias y deja los saldos en $ 0. Tus cuentas, categorías y diseños se
          conservan. Útil para quitar las pruebas antes de empezar a usar LESS de verdad.
        </Text>
        <View style={styles.pick}>
          <TextButton label="Borrar movimientos y transferencias" onPress={() => setClearOpen(true)} />
        </View>
        {clearStatus ? (
          <Text variant="caption" tone={clearStatus.tone} accessibilityLiveRegion="polite">
            {clearStatus.text}
          </Text>
        ) : null}

        {/* Solo en la versión de desarrollo: nunca aparece en la versión real. */}
        {__DEV__ ? (
          <>
            <Text variant="title" accessibilityRole="header" style={styles.section}>
              Datos de ejemplo
            </Text>
            <Text variant="bodyRegular" tone="muted">
              Solo en desarrollo. Agrega ingresos y gastos variados de los últimos 6 meses, con la nota «{SAMPLE_NOTE}»,
              para ver cómo se ven las estadísticas. Se quitan con «Empezar de cero».
            </Text>
            <View style={styles.pick}>
              <TextButton label="Cargar datos de ejemplo" onPress={loadSample} />
              <TextButton label="Metas y deseos de ejemplo" onPress={() => void loadGoalsAndWishes()} />
            </View>
            {sampleStatus ? (
              <Text variant="caption" tone="income" accessibilityLiveRegion="polite">
                {sampleStatus}
              </Text>
            ) : null}
          </>
        ) : null}
      </ScrollView>

      <ConfirmSheet
        visible={clearOpen}
        title="¿Borrar todos los movimientos?"
        message={`Se borran ${movements.length} movimientos y ${transfers.length} transferencias, y los saldos quedan en $ 0. Si quieres guardarlos, crea antes una copia. No se puede deshacer.`}
        confirmLabel="Borrar y empezar de cero"
        destructive
        onConfirm={clear}
        onClose={() => setClearOpen(false)}
      />
      <ConfirmSheet
        visible={confirmOpen}
        title="¿Reemplazar tus datos?"
        message="Todo lo que hay ahora en este teléfono se cambia por lo de la copia. No se puede deshacer."
        confirmLabel="Reemplazar mis datos"
        destructive
        icon="refresh-ccw"
        onConfirm={restore}
        onClose={() => setConfirmOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    minHeight: 48,
  },
  headerSpacer: { width: 40 },
  body: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.md },
  note: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-start',
  },
  section: { marginTop: space.lg },
  box: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.xs,
  },
  input: { fontFamily: fontFamily.medium, fontSize: typeScale.body.fontSize, minHeight: 40, paddingVertical: space.xs },
  pick: { alignItems: 'flex-start' },
  summary: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.lg, gap: space.sm },
});
