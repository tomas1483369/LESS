import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGoBack } from '@/features/navigation/useGoBack';
import { IconButton, TextButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { useDataStore } from '@/features/data/store';

type Kind = 'expense' | 'income';

/** Lista de categorías de gasto o de ingreso; cada una se toca para editarla. */
export function CategoriesScreen() {
  const router = useRouter();
  const goBack = useGoBack('/mas');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { categories, categoryUseCount } = useDataStore();
  const [kind, setKind] = useState<Kind>('expense');

  const shown = categories.filter((c) => c.type === kind);

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => goBack()} />
        <Text variant="heading" accessibilityRole="header">
          Categorías
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={[styles.segment, { backgroundColor: colors.surface, borderColor: colors.hairline }]} accessibilityRole="tablist">
        {(['expense', 'income'] as const).map((k) => {
          const selected = k === kind;
          return (
            <Pressable
              key={k}
              onPress={() => setKind(k)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              style={[styles.segmentItem, selected && { backgroundColor: colors.action }]}
            >
              <Text variant="label" weight="bold" color={selected ? colors.onAction : colors.ink}>
                {k === 'expense' ? 'Gastos' : 'Ingresos'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        {shown.map((c) => {
          const uses = categoryUseCount(c.id);
          return (
            <Pressable
              key={c.id}
              onPress={() => router.push({ pathname: '/categoria/[id]', params: { id: c.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${c.name}${c.isFavorite ? ', favorita' : ''}, ${uses} movimientos. Editar`}
              android_ripple={{ color: colors.hairline }}
              style={({ pressed }) => [styles.row, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
            >
              <CategoryBadge icon={c.icon} tone={c.tone} />
              <View style={styles.rowText}>
                <Text variant="body">{c.name}</Text>
                <Text variant="caption" tone="muted">
                  {uses === 0 ? 'Sin movimientos' : `${uses} ${uses === 1 ? 'movimiento' : 'movimientos'}`}
                </Text>
              </View>
              {c.isFavorite ? <Icon name="star" size={18} color={colors.inkMuted} /> : null}
              <Icon name="chevron-right" size={18} color={colors.inkMuted} />
            </Pressable>
          );
        })}
        <View style={styles.newRow}>
          <TextButton
            label={kind === 'expense' ? 'Nueva categoría de gasto' : 'Nueva categoría de ingreso'}
            onPress={() => router.push({ pathname: '/categoria/nueva', params: { tipo: kind } })}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    minHeight: 48,
  },
  headerSpacer: { width: 40 },
  segment: {
    flexDirection: 'row',
    marginHorizontal: space.lg,
    marginTop: space.sm,
    padding: space.xs,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: space.lg, paddingTop: space.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingHorizontal: space.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: { flex: 1 },
  pressed: { opacity: 0.7 },
  newRow: { alignItems: 'flex-start', paddingHorizontal: space.xs, paddingTop: space.md },
});
