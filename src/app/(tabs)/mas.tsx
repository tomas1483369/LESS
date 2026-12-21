import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { Icon } from '@/design/components/Icon';
import { ScreenHeader } from '@/design/components/ScreenHeader';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { authenticate, lockAvailability } from '@/features/lock/auth';
import { useAppLock } from '@/features/prefs/useAppLock';
import { shareMovementsCsv } from '@/features/backup/exportCsv';
import { useDataStore } from '@/features/data/store';
import { useThemePreference } from '@/features/prefs/themePreference';
import { UpdatesRow } from '@/features/updates/UpdatesRow';


export default function MoreScreen() {
  const store = useDataStore();
  const [csvNote, setCsvNote] = useState<{ text: string; error: boolean } | null>(null);
  const exportCsv = async () => {
    setCsvNote(null);
    try {
      await shareMovementsCsv(store);
      setCsvNote({ text: `Listo: ${store.movements.length + store.transfers.length} filas exportadas`, error: false });
    } catch {
      setCsvNote({ text: 'No se pudo crear el archivo. Inténtalo de nuevo.', error: true });
    }
  };
  const [themePref, setThemePref] = useThemePreference();
  const { colors } = useTheme();
  const router = useRouter();
  const [lockEnabled, setLockEnabled] = useAppLock();
  const [lockNote, setLockNote] = useState<string | null>(null);

  // Activar o desactivar pide autenticarse: confirma que funciona y que es el dueño quien lo cambia.
  const toggleLock = async (next: boolean) => {
    setLockNote(null);
    if (next) {
      const available = await lockAvailability();
      if (!available.ok) {
        setLockNote(available.reason);
        return;
      }
    }
    if (await authenticate(next ? 'Activar el bloqueo de LESS' : 'Desactivar el bloqueo de LESS')) setLockEnabled(next);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground }]}>
      <ScreenHeader title="Más" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.note, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Icon name="shield" size={20} />
          <Text variant="bodyRegular" style={styles.noteText}>
            Tus datos se guardan solo en este teléfono, cifrados. LESS no usa analítica ni publicidad.
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/categorias')}
          accessibilityRole="button"
          android_ripple={{ color: colors.hairline }}
          style={({ pressed }) => [styles.row, styles.first, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
        >
          <Icon name="tag" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Categorías</Text>
            <Text variant="caption" tone="muted">
              Íconos, colores, favoritas y nuevas categorías
            </Text>
          </View>
          <Icon name="chevron-right" size={18} color={colors.inkMuted} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/metas')}
          accessibilityRole="button"
          android_ripple={{ color: colors.hairline }}
          style={({ pressed }) => [styles.row, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
        >
          <Icon name="flag" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Metas de ahorro</Text>
            <Text variant="caption" tone="muted">
              Ahorrar para lo que de verdad importa
            </Text>
          </View>
          <Icon name="chevron-right" size={18} color={colors.inkMuted} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/resumen')}
          accessibilityRole="button"
          android_ripple={{ color: colors.hairline }}
          style={({ pressed }) => [styles.row, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
        >
          <Icon name="bar-chart-2" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Resumen del mes y del año</Text>
            <Text variant="caption" tone="muted">
              Cuánto entró, cuánto salió y en qué se fue
            </Text>
          </View>
          <Icon name="chevron-right" size={18} color={colors.inkMuted} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/deseos')}
          accessibilityRole="button"
          android_ripple={{ color: colors.hairline }}
          style={({ pressed }) => [styles.row, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
        >
          <Icon name="gift" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Lista de deseos</Text>
            <Text variant="caption" tone="muted">
              Lo que quieres comprar, con foto y precio, para pensarlo antes
            </Text>
          </View>
          <Icon name="chevron-right" size={18} color={colors.inkMuted} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/alertas')}
          accessibilityRole="button"
          android_ripple={{ color: colors.hairline }}
          style={({ pressed }) => [styles.row, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
        >
          <Icon name="bell" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Alertas de gasto</Text>
            <Text variant="caption" tone="muted">
              Avisos cuando estás gastando mucho
            </Text>
          </View>
          <Icon name="chevron-right" size={18} color={colors.inkMuted} />
        </Pressable>
        <Pressable
          onPress={() => router.push('/respaldo')}
          accessibilityRole="button"
          android_ripple={{ color: colors.hairline }}
          style={({ pressed }) => [styles.row, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
        >
          <Icon name="download" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Copia de seguridad</Text>
            <Text variant="caption" tone="muted">
              Exportar o restaurar un archivo cifrado
            </Text>
          </View>
          <Icon name="chevron-right" size={18} color={colors.inkMuted} />
        </Pressable>

        <Pressable
          onPress={() => void exportCsv()}
          accessibilityRole="button"
          android_ripple={{ color: colors.hairline }}
          style={({ pressed }) => [styles.row, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
        >
          <Icon name="file-text" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Exportar a Excel</Text>
            <Text variant="caption" tone={csvNote?.error ? 'error' : 'muted'}>
              {csvNote?.text ?? 'Todos tus movimientos en un archivo CSV'}
            </Text>
          </View>
          <Icon name="share-2" size={18} color={colors.inkMuted} />
        </Pressable>

        <View style={[styles.row, { borderBottomColor: colors.hairline }]}>
          <Icon name="lock" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Bloqueo con huella</Text>
            <Text variant="caption" tone="muted">
              Pedir huella, rostro o PIN al abrir LESS
            </Text>
          </View>
          <Switch
            value={lockEnabled}
            onValueChange={(v) => void toggleLock(v)}
            accessibilityLabel="Bloqueo con huella"
            trackColor={{ false: colors.hairline, true: colors.income }}
            thumbColor="#FFFFFF"
          />
        </View>
        {lockNote ? (
          <Text variant="caption" tone="error" style={styles.lockNote} accessibilityLiveRegion="polite">
            {lockNote}
          </Text>
        ) : null}

        <View style={[styles.row, styles.themeRow, { borderBottomColor: colors.hairline }]}>
          <Icon name="moon" size={20} />
          <View style={styles.rowText}>
            <Text variant="body">Apariencia</Text>
            <View style={[styles.themeSegment, { backgroundColor: colors.surface, borderColor: colors.hairline }]} accessibilityRole="radiogroup">
              {(['system', 'light', 'dark'] as const).map((p) => {
                const on = p === themePref;
                return (
                  <Pressable
                    key={p}
                    onPress={() => setThemePref(p)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    style={[styles.themeItem, on && { backgroundColor: colors.selected }]}
                  >
                    <Text variant="label" style={{ color: on ? colors.onSelected : colors.inkMuted }}>
                      {p === 'system' ? 'Sistema' : p === 'light' ? 'Claro' : 'Oscuro'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        <UpdatesRow />

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  themeRow: { paddingVertical: space.sm },
  themeSegment: { flexDirection: 'row', borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, padding: 3, marginTop: space.xs },
  themeItem: { flex: 1, minHeight: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  screen: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxxl },
  note: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-start',
  },
  noteText: { flex: 1 },
  first: { marginTop: space.lg },
  lockNote: { paddingHorizontal: space.xs, paddingTop: space.xs },
  pressed: { opacity: 0.7 },
  caption: { marginTop: space.xxl, marginBottom: space.xs, paddingLeft: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: 64,
    paddingHorizontal: space.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: { flex: 1 },
});
