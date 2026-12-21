import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { Icon, type IconName } from '@/design/components/Icon';
import { MonthSelector } from '@/design/components/MonthSelector';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categoryTones, radius, space } from '@/design/tokens';
import { currentYearMonth, monthLong, yearMonthOf, type YearMonth } from '@/domain/dates';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { expensesByCategory } from '@/domain/stats';
import { useDataStore } from '@/features/data/store';
import { useHideBalances } from '@/features/prefs/useHideBalances';

const coming: { icon: IconName; title: string; detail: string }[] = [
  { icon: 'trending-up', title: 'Evolución del saldo', detail: 'Cómo cambia tu saldo mes a mes' },
  { icon: 'bar-chart-2', title: 'Ingresos contra gastos', detail: 'Comparación de los últimos meses' },
];

/** Estadísticas: gastos del mes por categoría. Lo demás llega después del 1 de enero. */
export default function StatsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, scheme } = useTheme();
  const { movements, categories } = useDataStore();
  const [hidden] = useHideBalances();
  const [month, setMonth] = useState<YearMonth>(currentYearMonth);

  const monthsWithData = new Set(
    movements
      .filter((m) => m.type === 'expense' && m.paid)
      .map((m) => {
        const ym = yearMonthOf(m.date);
        return `${ym.year}-${ym.month}`;
      }),
  );
  const { total, rows } = expensesByCategory(movements, month);
  const money = (v: number) => (hidden ? HIDDEN_AMOUNT : formatCOP(v));

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => router.back()} />
        <Text variant="title" accessibilityRole="header">
          Estadísticas
        </Text>
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        <Text variant="heading" accessibilityRole="header">
          Gastos por categoría
        </Text>
        <View style={styles.monthLine}>
          <MonthSelector value={month} onChange={setMonth} hasData={(ym) => monthsWithData.has(`${ym.year}-${ym.month}`)} />
        </View>

        {rows.length === 0 ? (
          <View style={styles.empty}>
            <Text variant="body">Sin gastos pagados en {monthLong(month.month)}</Text>
            <Text variant="caption" tone="muted" align="center">
              Los pendientes y las transferencias no cuentan como gasto.
            </Text>
          </View>
        ) : (
          <>
            <Text variant="bodyRegular" tone="muted">
              Gastaste{' '}
              <Text variant="body" weight="bold" tabular>
                {money(total)}
              </Text>{' '}
              en {monthLong(month.month)}.
            </Text>
            {rows.map((r) => {
              const c = categories.find((x) => x.id === r.categoryId);
              const tone = categoryTones[c?.tone ?? 'pizarra'][scheme];
              const percent = Math.round(r.share * 100);
              return (
                <View
                  key={r.categoryId}
                  style={[styles.row, { borderBottomColor: colors.hairline }]}
                  accessible
                  accessibilityLabel={`${c?.name ?? 'Sin categoría'}: ${money(r.amount)}, ${percent} por ciento`}
                >
                  <CategoryBadge icon={c?.icon ?? 'circle'} tone={c?.tone ?? 'pizarra'} />
                  <View style={styles.flex}>
                    <View style={styles.rowHead}>
                      <Text variant="body" numberOfLines={1} style={styles.flex}>
                        {c?.name ?? 'Sin categoría'}
                      </Text>
                      <Text variant="body" weight="bold" tabular>
                        {money(r.amount)}
                      </Text>
                    </View>
                    <View style={styles.barLine}>
                      <View style={[styles.track, { backgroundColor: colors.hairline }]}>
                        <View style={[styles.fill, { width: `${Math.max(r.share * 100, 2)}%`, backgroundColor: tone.fg }]} />
                      </View>
                      <Text variant="caption" tone="muted" tabular style={styles.percent}>
                        {percent} %
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </>
        )}

        <Text variant="label" tone="muted" style={styles.coming} accessibilityRole="header">
          Llega después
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 56 },
  body: { paddingHorizontal: space.xl, paddingTop: space.md, gap: space.sm },
  monthLine: { alignItems: 'flex-start', marginBottom: space.xs },
  empty: { alignItems: 'center', gap: space.xs, paddingVertical: space.xxl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: 64,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  barLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xs },
  track: { flex: 1, height: 6, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: 6, borderRadius: radius.pill },
  percent: { width: 40, textAlign: 'right' },
  coming: { marginTop: space.xl },
});
