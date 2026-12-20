import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { ActivityIndicator, Keyboard, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { ConfirmSheet } from '@/design/components/ConfirmSheet';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { fontFamily, radius, space, typeScale } from '@/design/tokens';
import {
  BackupError,
  buildBackup,
  decryptBackup,
  encryptBackup,
  MIN_PASSWORD_LENGTH,
  type BackupFile,
} from '@/domain/backup';
import { localISODate } from '@/domain/dates';
import { useDataStore } from '@/features/data/store';

type Status = { tone: 'muted' | 'error' | 'income'; text: string } | null;

function errorText(e: unknown): string {
  if (e instanceof BackupError) return e.message;
  return 'Algo salió mal. Intenta de nuevo.';
}

const dateTime = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeStyle: 'short' });

/** Exportar y restaurar la copia de seguridad cifrada (decisión 0017). */
export function BackupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { exportTables, replaceAllData } = useDataStore();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<Status>(null);

  const [pickedText, setPickedText] = useState<string | null>(null);
  const [pickedName, setPickedName] = useState('');
  const [restorePassword, setRestorePassword] = useState('');
  const [opening, setOpening] = useState(false);
  const [opened, setOpened] = useState<BackupFile | null>(null);
  const [restoreStatus, setRestoreStatus] = useState<Status>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const tooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const mismatch = confirm.length > 0 && confirm !== password;
  const canExport = password.length >= MIN_PASSWORD_LENGTH && confirm === password && !exporting;

  const doExport = async () => {
    Keyboard.dismiss();
    setExporting(true);
    setExportStatus({ tone: 'muted', text: 'Cifrando tus datos… puede tardar unos segundos.' });
    try {
      const file = buildBackup(exportTables(), {
        createdAt: new Date().toISOString(),
        appVersion: Constants.expoConfig?.version ?? 'desconocida',
      });
      const text = await encryptBackup(file, password, { randomBytes: (n) => Crypto.getRandomBytes(n) });
      const out = new File(Paths.cache, `LESS-respaldo-${localISODate()}.less`);
      out.create({ overwrite: true });
      await out.write(text);
      await Sharing.shareAsync(out.uri, { mimeType: 'application/octet-stream', dialogTitle: 'Guardar copia de LESS' });
      setPassword('');
      setConfirm('');
      setExportStatus({
        tone: 'income',
        text: `Copia lista: ${file.counts.movements} movimientos y ${file.counts.accounts} cuentas. Guárdala en Drive y no olvides la contraseña.`,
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
    try {
      setPickedText(await new File(asset.uri).text());
      setPickedName(asset.name);
    } catch {
      setRestoreStatus({ tone: 'error', text: 'No se pudo leer el archivo.' });
    }
  };

  const openBackup = async () => {
    if (!pickedText) return;
    Keyboard.dismiss();
    setOpening(true);
    setRestoreStatus({ tone: 'muted', text: 'Abriendo la copia…' });
    try {
      const file = await decryptBackup(pickedText, restorePassword);
      setOpened(file);
      setRestoreStatus(null);
    } catch (e) {
      setRestoreStatus({ tone: 'error', text: errorText(e) });
    } finally {
      setOpening(false);
    }
  };

  const restore = () => {
    if (!opened) return;
    try {
      replaceAllData(opened.tables);
      setOpened(null);
      setPickedText(null);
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
        <IconButton icon="arrow-left" label="Volver" onPress={() => router.back()} />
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

        {/* Restaurar */}
        <Text variant="title" accessibilityRole="header" style={styles.section}>
          Restaurar
        </Text>
        <Text variant="bodyRegular" tone="muted">
          Reemplaza todos los datos de este teléfono por los de la copia.
        </Text>
        <View style={styles.pick}>
          <TextButton label={pickedText ? `Archivo: ${pickedName}` : 'Elegir archivo de copia'} onPress={pick} />
        </View>
        {pickedText && !opened ? (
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
      </ScrollView>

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
