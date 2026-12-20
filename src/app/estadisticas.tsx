import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/design/components/Buttons';
import { Icon, type IconName } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { space } from '@/design/tokens';

const coming: { icon: IconName; title: string; detail: string }[] = [
  { icon: 'pie-chart', title: 'Gastos por categoría', detail: 'En qué se va tu dinero cada mes' },
  { icon: 'trending-up', title: 'Evolución del saldo', detail: 'Cómo cambia tu saldo mes a mes' },
  { icon: 'bar-chart-2', title: 'Ingresos contra gastos', detail: 'Comparación de los últimos meses' },
];

/** Estadísticas e informes. La analítica llega después de la versión 1 (decisión 0005). */
export default function StatsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => router.back()} />
        <Text variant="title" accessibilityRole="header">
          Estadísticas
        </Text>
      </View>
      <View style={styles.body}>
        <Text variant="bodyRegular" tone="muted">
          Aquí vivirán tus informes y gráficas. Llegan en una próxima versión:
        </Text>
        {coming.map((c) => (
          <View key={c.title} style={[styles.row, { borderBottomColor: colors.hairline }]} accessible>
            <Icon name={c.icon} size={22} color={colors.inkMuted} />
            <View style={styles.flex}>
              <Text variant="body">{c.title}</Text>
              <Text variant="caption" tone="muted">
                {c.detail}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 56 },
  body: { paddingHorizontal: space.xl, paddingTop: space.md, gap: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: 64,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
