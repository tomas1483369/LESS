import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/design/components/Icon';
import { ScreenHeader } from '@/design/components/ScreenHeader';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';

const upcoming: { icon: IconName; title: string; detail: string }[] = [
  { icon: 'lock', title: 'Bloqueo', detail: 'Abrir LESS con huella o rostro' },
];

export default function MoreScreen() {
  const { colors } = useTheme();
  const router = useRouter();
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

        <Text variant="label" tone="muted" style={styles.caption} accessibilityRole="header">
          Llega en las próximas versiones
        </Text>
        {upcoming.map((u) => (
          <View key={u.title} style={[styles.row, { borderBottomColor: colors.hairline }]} accessible>
            <Icon name={u.icon} size={20} color={colors.inkMuted} />
            <View style={styles.rowText}>
              <Text variant="body">{u.title}</Text>
              <Text variant="caption" tone="muted">
                {u.detail}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
