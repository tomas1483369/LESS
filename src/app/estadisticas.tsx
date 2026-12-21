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
import { currentYearMonth, monthLong, monthShort, yearMonthOf, type YearMonth } from '@/domain/dates';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { expensesByCategory, monthlyFlow } from '@/domain/stats';
import { useDataStore } from '@/features/data/store';
import { useHideBalances } from '@/features/prefs/useHideBalances';

const coming: { icon: IconName; title: string; detail: string }[] = [
  { icon: 'trending-up', title: 'Evolución del saldo', detail: 'Cómo cambia tu saldo mes a mes' },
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
  const flow = monthlyFlow(movements, currentYearMonth(), 6);
  const flowMax = Math.max(1, ...flow.flatMap((f) => [f.income, f.expense]));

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

        <Text variant="heading" accessibilityRole="header" style={styles.section}>
          Ingresos contra gastos
        </Text>
        <Text variant="caption" tone="muted">
          Últimos 6 meses, solo lo pagado o recibido.
        </Text>
        <View style={styles.legend}>
          <View style={[styles.legendDot, { backgroundColor: colors.income }]} />
          <Text variant="caption" tone="muted">
            Ingresos
          </Text>
          <View style={[styles.legendDot, { backgroundColor: colors.ink }]} />
          <Text variant="caption" tone="muted">
            Gastos
          </Text>
        </View>
        {flow.map((f) => (
          <View
            key={`${f.month.year}-${f.month.month}`}
            style={[styles.flowRow, { borderBottomColor: colors.hairline }]}
            accessible
            accessibilityLabel={`${monthLong(f.month.month)} ${f.month.year}: ingresos ${money(f.income)}, gastos ${money(f.expense)}, quedó ${money(f.net)}`}
          >
            <Text variant="label" style={styles.flowMonth}>
              {monthShort(f.month.month)}
            </Text>
            <View style={styles.flex}>
              <View style={[styles.flowBar, { width: `${(f.income / flowMax) * 100}%`, backgroundColor: colors.income }]} />
              <View style={[styles.flowBar, { width: `${(f.expense / flowMax) * 100}%`, backgroundColor: colors.ink }]} />
            </View>
            <Text variant="label" weight="bold" tabular tone={f.net < 0 ? 'error' : f.net > 0 ? 'income' : 'muted'} style={styles.flowNet}>
              {hidden ? HIDDEN_AMOUNT : formatCOP(f.net, 'always')}
            </Text>
          </View>
        ))}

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
  section: { marginTop: space.xl },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginLeft: space.xs },
  flowRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 52, borderBottomWidth: StyleSheet.hairlineWidth },
  flowMonth: { width: 36 },
  flowBar: { height: 8, borderRadius: radius.pill, marginVertical: 2, minWidth: 2 },
  flowNet: { minWidth: 96, textAlign: 'right' },
});
