import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { IconButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { DonutChart } from '@/design/components/DonutChart';
import { Icon } from '@/design/components/Icon';
import { MonthSelector } from '@/design/components/MonthSelector';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categoryTones, radius, space } from '@/design/tokens';
import { currentYearMonth, monthLong, monthShort, yearMonthOf, type YearMonth } from '@/domain/dates';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { monthlyFlow, totalsByCategory } from '@/domain/stats';
import { useDataStore } from '@/features/data/store';
import { useHideBalances } from '@/features/prefs/useHideBalances';
import { useShowStatsChart } from '@/features/prefs/useShowStatsChart';

type Kind = 'expense' | 'income';

const FLOW_MONTHS = 6;
const FLOW_HEIGHT = 140;

/** Estadísticas: dona por categoría (gastos o ingresos) y columnas de ingresos contra gastos. */
export default function StatsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, scheme } = useTheme();
  const { movements, categories } = useDataStore();
  const [hidden] = useHideBalances();
  const [chartShown, toggleChart] = useShowStatsChart();
  const [month, setMonth] = useState<YearMonth>(currentYearMonth);
  const [kind, setKind] = useState<Kind>('expense');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flowIndex, setFlowIndex] = useState(FLOW_MONTHS - 1);

  const money = (v: number, sign: 'auto' | 'always' = 'auto') => (hidden ? HIDDEN_AMOUNT : formatCOP(v, sign));

  const monthsWithData = new Set(
    movements
      .filter((m) => m.type === kind && m.paid)
      .map((m) => {
        const ym = yearMonthOf(m.date);
        return `${ym.year}-${ym.month}`;
      }),
  );

  const { total, rows } = totalsByCategory(movements, month, kind);
  const catOf = (id: string) => categories.find((c) => c.id === id);
  const colorOf = (id: string) => categoryTones[catOf(id)?.tone ?? 'pizarra'][scheme].fg;
  const slices = rows.map((r) => ({ key: r.categoryId, share: r.share, color: colorOf(r.categoryId) }));
  const selectedIndex = rows.findIndex((r) => r.categoryId === selectedId);
  const selected = selectedIndex >= 0 ? rows[selectedIndex] : null;
  const select = (id: string | null) => setSelectedId((cur) => (cur === id ? null : id));

  const flow = monthlyFlow(movements, currentYearMonth(), FLOW_MONTHS);
  const flowMax = Math.max(1, ...flow.flatMap((f) => [f.income, f.expense]));
  const shownFlow = flow[flowIndex];
  const barHeight = (v: number) => (v > 0 ? Math.max(3, (v / flowMax) * FLOW_HEIGHT) : 0);

  const changeKind = (k: Kind) => {
    setKind(k);
    setSelectedId(null);
  };
  const changeMonth = (ym: YearMonth) => {
    setMonth(ym);
    setSelectedId(null);
  };

  const verb = kind === 'expense' ? 'Gastaste' : 'Recibiste';

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => router.back()} />
        <Text variant="title" accessibilityRole="header">
          Estadísticas
        </Text>
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        {/* Por categoría */}
        <View style={[styles.segment, { backgroundColor: colors.surface, borderColor: colors.hairline }]} accessibilityRole="tablist">
          {(['expense', 'income'] as const).map((k) => {
            const on = kind === k;
            return (
              <Pressable
                key={k}
                onPress={() => changeKind(k)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.segmentItem, on && { backgroundColor: colors.ink }]}
              >
                <Text variant="label" tone={on ? 'onInk' : 'muted'}>
                  {k === 'expense' ? 'Gastos' : 'Ingresos'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.monthLine}>
          <MonthSelector value={month} onChange={changeMonth} hasData={(ym) => monthsWithData.has(`${ym.year}-${ym.month}`)} />
          <IconButton
            icon="pie-chart"
            label={chartShown ? 'Ocultar gráfica' : 'Mostrar gráfica'}
            selected={chartShown}
            onPress={toggleChart}
          />
        </View>

        {chartShown ? (
        <DonutChart
          slices={slices}
          selected={selectedIndex >= 0 ? selectedIndex : null}
          onSelect={(i) => setSelectedId(i === null ? null : (rows[i]?.categoryId ?? null))}
          accessibilityLabel={`Gráfica de ${kind === 'expense' ? 'gastos' : 'ingresos'} por categoría`}
        >
          {rows.length === 0 ? (
            <Text variant="caption" tone="muted" align="center">
              Sin {kind === 'expense' ? 'gastos' : 'ingresos'}
              {'\n'}en {monthLong(month.month)}
            </Text>
          ) : selected ? (
            <>
              <Text variant="label" align="center" numberOfLines={2}>
                {catOf(selected.categoryId)?.name ?? 'Sin categoría'}
              </Text>
              <Text variant="heading" weight="bold" tabular align="center" numberOfLines={1} adjustsFontSizeToFit>
                {money(selected.amount)}
              </Text>
              <Text variant="caption" tone="muted" tabular>
                {Math.round(selected.share * 100)} % del total
              </Text>
            </>
          ) : (
            <>
              <Text variant="caption" tone="muted" align="center">
                {verb} en {monthLong(month.month)}
              </Text>
              <Text variant="heading" weight="bold" tabular align="center" numberOfLines={1} adjustsFontSizeToFit>
                {money(total)}
              </Text>
              <Text variant="caption" tone="muted" align="center">
                Gírala o toca una porción
              </Text>
            </>
          )}
        </DonutChart>
        ) : rows.length > 0 ? (
          <Text variant="bodyRegular" tone="muted">
            {verb}{' '}
            <Text variant="body" weight="bold" tabular>
              {money(total)}
            </Text>{' '}
            en {monthLong(month.month)}.
          </Text>
        ) : null}

        {rows.length === 0 ? (
          <Text variant="caption" tone="muted" align="center">
            Solo cuenta lo {kind === 'expense' ? 'pagado' : 'recibido'}: los pendientes y las transferencias no entran.
          </Text>
        ) : (
          rows.map((r) => {
            const c = catOf(r.categoryId);
            const percent = Math.round(r.share * 100);
            const on = r.categoryId === selectedId;
            return (
              <Pressable
                key={r.categoryId}
                onPress={() => select(r.categoryId)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${c?.name ?? 'Sin categoría'}: ${money(r.amount)}, ${percent} por ciento`}
                style={[
                  styles.catRow,
                  { backgroundColor: on ? colors.surface : 'transparent', borderColor: on ? colors.hairline : 'transparent' },
                ]}
              >
                <PercentRing share={r.share} color={colorOf(r.categoryId)} track={colors.hairline} />
                <CategoryBadge icon={c?.icon ?? 'circle'} tone={c?.tone ?? 'pizarra'} size={32} />
                <Text variant="body" numberOfLines={1} style={styles.flex}>
                  {c?.name ?? 'Sin categoría'}
                </Text>
                <Text variant="body" weight="bold" tabular>
                  {money(r.amount)}
                </Text>
              </Pressable>
            );
          })
        )}

        {/* Ingresos contra gastos */}
        <Text variant="heading" accessibilityRole="header" style={styles.section}>
          Ingresos contra gastos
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
          <Text variant="caption" tone="muted" style={styles.legendNote}>
            Últimos {FLOW_MONTHS} meses
          </Text>
        </View>

        <View style={[styles.columns, { borderBottomColor: colors.hairline }]}>
          {flow.map((f, i) => {
            const on = i === flowIndex;
            return (
              <Pressable
                key={`${f.month.year}-${f.month.month}`}
                onPress={() => setFlowIndex(i)}
                style={styles.column}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${monthLong(f.month.month)} ${f.month.year}: ingresos ${money(f.income)}, gastos ${money(f.expense)}`}
              >
                <View style={[styles.bars, on && { backgroundColor: colors.surface }]}>
                  <View style={[styles.bar, { height: barHeight(f.income), backgroundColor: colors.income }]} />
                  <View style={[styles.bar, { height: barHeight(f.expense), backgroundColor: colors.ink }]} />
                </View>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.columnLabels}>
          {flow.map((f, i) => (
            <Text
              key={`${f.month.year}-${f.month.month}`}
              variant="caption"
              tone={i === flowIndex ? 'ink' : 'muted'}
              weight={i === flowIndex ? 'bold' : undefined}
              align="center"
              style={styles.flex}
            >
              {monthShort(f.month.month)}
            </Text>
          ))}
        </View>

        <View style={[styles.flowDetail, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Text variant="label" tone="muted">
            {monthLong(shownFlow.month.month)} {shownFlow.month.year}
          </Text>
          <FlowLine label="Ingresos" value={money(shownFlow.income)} tone="income" />
          <FlowLine label="Gastos" value={money(shownFlow.expense)} />
          <View style={[styles.divider, { backgroundColor: colors.hairline }]} />
          <FlowLine
            label={shownFlow.net < 0 ? 'Gastaste de más' : 'Te quedó'}
            value={money(shownFlow.net, 'always')}
            tone={shownFlow.net < 0 ? 'error' : shownFlow.net > 0 ? 'income' : 'muted'}
            bold
          />
        </View>

        <Text variant="label" tone="muted" style={styles.coming} accessibilityRole="header">
          Llega después
        </Text>
        <View style={[styles.comingRow, { borderBottomColor: colors.hairline }]} accessible>
          <Icon name="trending-up" size={22} color={colors.inkMuted} />
          <View style={styles.flex}>
            <Text variant="body">Evolución del saldo</Text>
            <Text variant="caption" tone="muted">
              Cómo cambia tu saldo mes a mes
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

/** Anillo pequeño con el porcentaje en el centro. */
function PercentRing({ share, color, track }: { share: number; color: string; track: string }) {
  const size = 44;
  const stroke = 4;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  return (
    <View style={styles.ring}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference * share} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text variant="caption" tabular style={styles.ringText}>
        {Math.round(share * 100)}%
      </Text>
    </View>
  );
}

function FlowLine({ label, value, tone, bold }: { label: string; value: string; tone?: 'income' | 'error' | 'muted'; bold?: boolean }) {
  return (
    <View style={styles.flowLine}>
      <Text variant="body" style={styles.flex}>
        {label}
      </Text>
      <Text variant="body" weight={bold ? 'bold' : undefined} tone={tone} tabular>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 56 },
  body: { paddingHorizontal: space.xl, paddingTop: space.sm, gap: space.sm },
  segment: { flexDirection: 'row', borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, padding: 4 },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  monthLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.xs },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingHorizontal: space.sm,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  ring: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  ringText: { fontSize: 11 },
  section: { marginTop: space.xl },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendNote: { marginLeft: 'auto' },
  columns: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: FLOW_HEIGHT + space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginTop: space.sm,
  },
  column: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 3,
    height: '100%',
    paddingTop: space.sm,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
  },
  bar: { width: 14, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  columnLabels: { flexDirection: 'row' },
  flowDetail: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: space.lg, gap: space.xs, marginTop: space.sm },
  flowLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: space.xs },
  coming: { marginTop: space.xl },
  comingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: 64,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
