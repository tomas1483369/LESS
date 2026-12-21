import { useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { budgetOverview } from '@/domain/budgets';
import { currentYearMonth, monthLong } from '@/domain/dates';
import { formatCOP } from '@/domain/money';
import { recap, type RecapPeriod } from '@/domain/recap';
import { useDataStore } from '@/features/data/store';
import { useGoBack } from '@/features/navigation/useGoBack';

/** El periodo que se muestra al abrir: la primera semana del mes, el mes que acaba de cerrar. */
export function defaultRecapPeriod(today: Date = new Date()): RecapPeriod {
  const now = currentYearMonth(today);
  if (today.getDate() > 7) return { kind: 'month', ...now };
  return now.month === 0 ? { kind: 'month', year: now.year - 1, month: 11 } : { kind: 'month', year: now.year, month: now.month - 1 };
}

function shift(p: RecapPeriod, delta: number): RecapPeriod {
  if (p.kind === 'year') return { kind: 'year', year: p.year + delta };
  const t = p.year * 12 + p.month + delta;
  return { kind: 'month', year: Math.floor(t / 12), month: ((t % 12) + 12) % 12 };
}

function isFuture(p: RecapPeriod): boolean {
  const now = currentYearMonth();
  return p.kind === 'year' ? p.year > now.year : p.year * 12 + p.month > now.year * 12 + now.month;
}

const pct = (x: number) => `${Math.round(Math.abs(x) * 100)} %`;

/** Resumen del mes o del año: cuánto entró, cuánto salió, qué te quedó y en qué se fue. */
export function RecapScreen() {
  const goBack = useGoBack('/');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const store = useDataStore();
  const params = useLocalSearchParams<{ kind?: string }>();
  const [period, setPeriod] = useState<RecapPeriod>(() => {
    const d = defaultRecapPeriod();
    // El anual se abre en el año del mes que se está resumiendo (en enero, el año que acaba de cerrar).
    return params.kind === 'year' && d.kind === 'month' ? { kind: 'year', year: d.year } : d;
  });

  const r = recap(store.movements, period);
  const before = shift(period, -1);
  const prevLabel = before.kind === 'year' ? String(before.year) : monthLong(before.month);
  const label = period.kind === 'year' ? String(period.year) : `${monthLong(period.month)} ${period.year}`;
  const where = period.kind === 'year' ? `En ${period.year}` : `En ${monthLong(period.month)}`;
  const category = (id: string) => store.categories.find((c) => c.id === id);

  const headline =
    r.count === 0
      ? `${where} no registraste movimientos pagados.`
      : r.expenseChange === null
        ? `${where} gastaste ${formatCOP(r.expense)}.`
        : Math.abs(r.expenseChange) < 0.02
          ? `${where} gastaste casi lo mismo que en ${prevLabel}.`
          : `${where} gastaste ${pct(r.expenseChange)} ${r.expenseChange < 0 ? 'menos' : 'más'} que en ${prevLabel}.`;

  const goalSaved = store.goalContributions
    .filter((c) => (period.kind === 'year' ? c.date.startsWith(`${period.year}-`) : c.date.startsWith(`${period.year}-${String(period.month + 1).padStart(2, '0')}-`)))
    .reduce((a, c) => a + c.amount, 0);
  const budgets = period.kind === 'month' ? budgetOverview(store.movements, store.budgets, period) : null;
  const withLimit = budgets?.rows.filter((b) => b.limit !== null) ?? [];
  const kept = withLimit.filter((b) => b.paid <= (b.limit ?? 0)).length;

  const card = { backgroundColor: colors.surface, borderColor: colors.hairline };

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => goBack()} />
        <Text variant="title" accessibilityRole="header" style={styles.flex}>
          Resumen
        </Text>
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        <View style={[styles.segment, card]} accessibilityRole="radiogroup">
          {(['month', 'year'] as const).map((k) => {
            const on = period.kind === k;
            return (
              <Pressable
                key={k}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setPeriod(k === 'year' ? { kind: 'year', year: period.year } : period.kind === 'month' ? period : defaultRecapPeriod())}
                style={[styles.segmentItem, on && { backgroundColor: colors.selected }]}
              >
                <Text variant="label" style={{ color: on ? colors.onSelected : colors.inkMuted }}>
                  {k === 'month' ? 'Mes' : 'Año'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.periodRow}>
          <IconButton icon="chevron-left" label="Periodo anterior" onPress={() => setPeriod(shift(period, -1))} />
          <Text variant="heading" style={styles.capital}>
            {label}
          </Text>
          {isFuture(shift(period, 1)) ? (
            <View style={styles.navSpacer} />
          ) : (
            <IconButton icon="chevron-right" label="Periodo siguiente" onPress={() => setPeriod(shift(period, 1))} />
          )}
        </View>

        <Text variant="title" accessibilityLiveRegion="polite">
          {headline}
        </Text>

        <View style={[styles.card, card]}>
          <Line label="Entró" value={formatCOP(r.income)} tone="income" />
          <Line label="Salió" value={formatCOP(-r.expense)} />
          <View style={[styles.rule, { backgroundColor: colors.hairline }]} />
          <Line
            label={r.saved >= 0 ? 'Te quedó' : 'Gastaste de más'}
            value={formatCOP(r.saved)}
            tone={r.saved >= 0 ? 'income' : 'error'}
            strong
          />
          {r.savedRate !== null && r.saved > 0 ? (
            <Text variant="caption" tone="muted">
              Guardaste el {pct(r.savedRate)} de lo que entró.
            </Text>
          ) : null}
        </View>

        {r.top.length > 0 ? (
          <Section title="En qué se fue más">
            {r.top.map((t) => {
              const c = category(t.categoryId);
              return (
                <View key={t.categoryId} style={styles.topRow}>
                  {c ? <CategoryBadge icon={c.icon} tone={c.tone} size={36} /> : null}
                  <Text variant="body" style={styles.flex} numberOfLines={1}>
                    {c?.name ?? 'Categoría'}
                  </Text>
                  <View style={styles.right}>
                    <Text variant="body" tabular>
                      {formatCOP(t.amount)}
                    </Text>
                    <Text variant="caption" tone="muted">
                      {pct(t.share)} del gasto
                    </Text>
                  </View>
                </View>
              );
            })}
          </Section>
        ) : null}

        {r.months ? (
          <Section title="Mes a mes">
            <Line label={`Más gasto: ${monthLong(r.months.highest.month)}`} value={formatCOP(r.months.highest.expense)} />
            {r.months.lowest.month !== r.months.highest.month ? (
              <Line label={`Menos gasto: ${monthLong(r.months.lowest.month)}`} value={formatCOP(r.months.lowest.expense)} />
            ) : null}
          </Section>
        ) : null}

        {withLimit.length > 0 || goalSaved !== 0 ? (
          <Section title="Tus planes">
            {withLimit.length > 0 ? (
              <Text variant="body">
                {kept === withLimit.length
                  ? `Cumpliste los ${withLimit.length} presupuestos.`
                  : `Cumpliste ${kept} de ${withLimit.length} presupuestos.`}
              </Text>
            ) : null}
            {goalSaved !== 0 ? (
              <Text variant="body">
                {goalSaved > 0 ? `Apartaste ${formatCOP(goalSaved)} para tus metas.` : `Sacaste ${formatCOP(-goalSaved)} de tus metas.`}
              </Text>
            ) : null}
          </Section>
        ) : null}

        <Text variant="caption" tone="muted">
          Solo cuenta lo pagado o recibido; los pendientes y las transferencias entre tus cuentas no.
        </Text>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <Text variant="label" tone="muted">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Line({ label, value, tone, strong }: { label: string; value: string; tone?: 'income' | 'error'; strong?: boolean }) {
  return (
    <View style={styles.line}>
      <Text variant={strong ? 'heading' : 'body'} style={[styles.flex, styles.capital]}>
        {label}
      </Text>
      <Text variant={strong ? 'heading' : 'body'} tone={tone} tabular>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  capital: { textTransform: 'capitalize' },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 48 },
  body: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.lg },
  segment: { flexDirection: 'row', borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, padding: 3 },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  navSpacer: { width: 40 },
  periodRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.lg, gap: space.sm },
  rule: { height: StyleSheet.hairlineWidth, marginVertical: space.xs },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.xs },
  right: { alignItems: 'flex-end' },
});
