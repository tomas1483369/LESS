import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { useGoBack } from '@/features/navigation/useGoBack';
import { IconButton } from '@/design/components/Buttons';
import { AreaChart } from '@/design/components/AreaChart';
import { DonutChart } from '@/design/components/DonutChart';
import { Icon } from '@/design/components/Icon';
import { MonthSelector } from '@/design/components/MonthSelector';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categoryChartColors, radius, space } from '@/design/tokens';
import { currentYearMonth, localISODate, monthLong, monthShort, yearMonthOf, type YearMonth } from '@/domain/dates';
import { balanceSeries, seriesChange } from '@/domain/evolution';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { monthlyFlow, totalsByCategory } from '@/domain/stats';
import { useDataStore } from '@/features/data/store';
import { useHideBalances } from '@/features/prefs/useHideBalances';
import { useShowStatsChart } from '@/features/prefs/useShowStatsChart';
import { useStatsCollapsed } from '@/features/prefs/useStatsCollapsed';

type Kind = 'expense' | 'income';

const FLOW_MONTHS = 6;
const FLOW_HEIGHT = 140;

/** Estadísticas: gastos e ingresos del mes por categoría (dona) y columnas de ingresos contra gastos. */
export default function StatsScreen() {
  const goBack = useGoBack('/');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { movements } = useDataStore();
  const [hidden] = useHideBalances();
  const [month, setMonth] = useState<YearMonth>(currentYearMonth);

  const money = (v: number, sign: 'auto' | 'always' = 'auto') => (hidden ? HIDDEN_AMOUNT : formatCOP(v, sign));

  const monthsWithData = new Set(
    movements
      .filter((m) => m.paid)
      .map((m) => {
        const ym = yearMonthOf(m.date);
        return `${ym.year}-${ym.month}`;
      }),
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => goBack()} />
        <Text variant="title" accessibilityRole="header" style={styles.flex}>
          Estadísticas
        </Text>
        <MonthSelector value={month} onChange={setMonth} hasData={(ym) => monthsWithData.has(`${ym.year}-${ym.month}`)} />
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        <EvolutionSection money={money} />
        <CategorySection kind="expense" month={month} money={money} />
        <CategorySection kind="income" month={month} money={money} />

        <FlowSection money={money} />
      </ScrollView>
    </View>
  );
}

/** Ingresos contra gastos de los últimos meses, en columnas. */
function FlowSection({ money }: { money: (v: number, sign?: 'auto' | 'always') => string }) {
  const { colors } = useTheme();
  const { movements } = useDataStore();
  const [collapsed, toggle] = useStatsCollapsed('flow');
  const [flowIndex, setFlowIndex] = useState(FLOW_MONTHS - 1);
  const flow = monthlyFlow(movements, currentYearMonth(), FLOW_MONTHS);
  const flowMax = Math.max(1, ...flow.flatMap((f) => [f.income, f.expense]));
  const shownFlow = flow[flowIndex];
  const barHeight = (v: number) => (v > 0 ? Math.max(3, (v / flowMax) * FLOW_HEIGHT) : 0);

  return (
    <View style={styles.sectionBox}>
      <SectionHead title="Ingresos contra gastos" collapsed={collapsed} onToggle={toggle}>
        <Text variant="label" tone={shownFlow.net < 0 ? 'error' : shownFlow.net > 0 ? 'income' : 'muted'} tabular>
          {shownFlow.net < 0 ? 'Gastaste de más' : 'Te quedó'} {money(shownFlow.net, 'always')} en {monthLong(shownFlow.month.month)}
        </Text>
      </SectionHead>
      {collapsed ? null : (
        <>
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

            <View style={[styles.card, styles.flowDetail, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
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
        </>
      )}
    </View>
  );
}

/** Una sección al estilo de Budge: título, total, botón de gráfica, dona y tarjetas por categoría. */
function CategorySection({
  kind,
  month,
  money,
}: {
  kind: Kind;
  month: YearMonth;
  money: (v: number, sign?: 'auto' | 'always') => string;
}) {
  const { colors, scheme } = useTheme();
  const { movements, categories } = useDataStore();
  const [chartShown, toggleChart] = useShowStatsChart(kind);
  const [collapsed, toggle] = useStatsCollapsed(kind);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shownFor, setShownFor] = useState(`${month.year}-${month.month}`);

  // Al cambiar de mes se quita la selección.
  const monthKey = `${month.year}-${month.month}`;
  if (shownFor !== monthKey) {
    setShownFor(monthKey);
    setSelectedId(null);
  }

  const { total, rows } = totalsByCategory(movements, month, kind);
  const catOf = (id: string) => categories.find((c) => c.id === id);
  const colorOf = (id: string) => categoryChartColors[catOf(id)?.tone ?? 'pizarra'][scheme];
  const nameOf = (id: string) => catOf(id)?.name ?? 'Sin categoría';
  const slices = rows.map((r) => ({ key: r.categoryId, share: r.share, color: colorOf(r.categoryId), label: nameOf(r.categoryId) }));
  const selectedIndex = rows.findIndex((r) => r.categoryId === selectedId);
  const selected = selectedIndex >= 0 ? rows[selectedIndex] : null;
  const isExpense = kind === 'expense';
  const title = isExpense ? 'Gastos' : 'Ingresos';

  return (
    <View style={styles.sectionBox}>
      <SectionHead
        title={title}
        collapsed={collapsed}
        onToggle={toggle}
        actions={
          rows.length > 0 ? (
            <IconButton
              icon="pie-chart"
              label={chartShown ? `Ocultar gráfica de ${title.toLowerCase()}` : `Mostrar gráfica de ${title.toLowerCase()}`}
              selected={chartShown}
              onPress={toggleChart}
            />
          ) : null
        }
      >
          <View style={styles.totalLine}>
            <Icon name={isExpense ? 'arrow-up-right' : 'arrow-down-left'} size={18} color={colors.inkMuted} />
            <Text variant="heading" tabular tone={isExpense ? 'ink' : 'income'}>
              {total === 0 ? money(0) : (isExpense ? '−' : '+') + money(total)}
            </Text>
          </View>
      </SectionHead>

      {collapsed ? null : rows.length === 0 ? (
        <Text variant="bodyRegular" tone="muted">
          Sin {title.toLowerCase()} {isExpense ? 'pagados' : 'recibidos'} en {monthLong(month.month)}.
        </Text>
      ) : (
        <>
          {chartShown ? (
            <View style={styles.chartBleed}>
            <DonutChart
              slices={slices}
              selected={selectedIndex >= 0 ? selectedIndex : null}
              onSelect={(i) => setSelectedId(i === null ? null : (rows[i]?.categoryId ?? null))}
              accessibilityLabel={`Gráfica de ${title.toLowerCase()} por categoría`}
            >
              {selected ? (
                <>
                  <Text variant="caption" align="center" numberOfLines={2}>
                    {nameOf(selected.categoryId)}
                  </Text>
                  <Text variant="label" weight="bold" tabular align="center" numberOfLines={1} adjustsFontSizeToFit>
                    {money(selected.amount)}
                  </Text>
                </>
              ) : null}
            </DonutChart>
            </View>
          ) : null}

          {rows.map((r) => {
            const percent = Math.round(r.share * 100);
            const on = r.categoryId === selectedId;
            return (
              <Pressable
                key={r.categoryId}
                onPress={() => setSelectedId((cur) => (cur === r.categoryId ? null : r.categoryId))}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${nameOf(r.categoryId)}: ${money(r.amount)}, ${percent} por ciento`}
                style={[
                  styles.card,
                  styles.catCard,
                  { backgroundColor: colors.surface, borderColor: on ? colorOf(r.categoryId) : colors.hairline },
                  on && styles.catCardOn,
                ]}
              >
                <PercentRing share={r.share} color={colorOf(r.categoryId)} track={colors.hairline} />
                <Text variant="body" weight="bold" numberOfLines={1} style={styles.flex}>
                  {nameOf(r.categoryId)}
                </Text>
                <Text variant="body" tabular>
                  {money(r.amount)}
                </Text>
              </Pressable>
            );
          })}
        </>
      )}
    </View>
  );
}

const RANGES = [
  { key: '1M', label: '1M', months: 1 },
  { key: '3M', label: '3M', months: 3 },
  { key: '6M', label: '6M', months: 6 },
  { key: '1A', label: '1A', months: 12 },
] as const;

const dayShort = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });
const dayLong = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

/** Evolución del saldo total en el tiempo, con rangos como en Budge. */
function EvolutionSection({ money }: { money: (v: number, sign?: 'auto' | 'always') => string }) {
  const { colors } = useTheme();
  const { accounts, movements } = useDataStore();
  const [range, setRange] = useState<(typeof RANGES)[number]['key']>('3M');
  const [collapsed, toggle] = useStatsCollapsed('evolution');

  const today = new Date();
  const months = RANGES.find((r) => r.key === range)?.months ?? 3;
  // Mismo día de hace N meses (sin pasarse del último día de ese mes) + 1: el rango no queda corto a fin de mes.
  const lastDay = new Date(today.getFullYear(), today.getMonth() - months + 1, 0).getDate();
  const start = new Date(today.getFullYear(), today.getMonth() - months, Math.min(today.getDate(), lastDay) + 1);
  // Hasta hoy, o hasta el último movimiento pagado con fecha futura: así el saldo final coincide con el del Inicio.
  const latest = movements.reduce((max, m) => (m.paid && m.date > max ? m.date : max), localISODate(today));
  const series = balanceSeries(accounts, movements, localISODate(start), latest);
  const change = seriesChange(series);
  const asDate = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const points = series.map((p) => ({ label: dayLong.format(asDate(p.date)), value: p.balance }));
  const mid = series[Math.floor(series.length / 2)];
  const axis: [string, string, string] | undefined =
    series.length > 0
      ? [dayShort.format(asDate(series[0].date)), dayShort.format(asDate(mid.date)), dayShort.format(asDate(series[series.length - 1].date))]
      : undefined;
  const current = series.length > 0 ? series[series.length - 1].balance : 0;
  const up = change.amount >= 0;

  return (
    <View style={styles.sectionBox}>
      <SectionHead title="Evolución del saldo" collapsed={collapsed} onToggle={toggle}>
          <Text variant="heading" tabular>
            {money(current)}
          </Text>
          <Text variant="label" tone={change.amount === 0 ? 'muted' : up ? 'income' : 'error'} tabular>
            {money(change.amount, 'always')}
            {change.percent !== null ? ` (${up ? '+' : ''}${change.percent} %)` : ''} en {months === 12 ? 'un año' : months === 1 ? 'un mes' : `${months} meses`}
          </Text>
      </SectionHead>
      {collapsed ? null : (
      <>
      <View style={[styles.segment, { backgroundColor: colors.surface, borderColor: colors.hairline }]} accessibilityRole="tablist">
        {RANGES.map((r) => {
          const on = r.key === range;
          return (
            <Pressable
              key={r.key}
              onPress={() => setRange(r.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={r.months === 12 ? 'Último año' : `Últimos ${r.months} ${r.months === 1 ? 'mes' : 'meses'}`}
              style={[styles.segmentItem, on && { backgroundColor: colors.selected }]}
            >
              <Text variant="label" style={{ color: on ? colors.onSelected : colors.inkMuted }}>
                {r.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={[styles.card, styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
        <AreaChart
          points={points}
          color={colors.action}
          formatValue={(v) => money(v)}
          axisLabels={axis}
          accessibilityLabel={`Evolución del saldo: ${money(current)}, cambio de ${money(change.amount, 'always')}. Toca y arrastra para ver cada día.`}
        />
      </View>
      <Text variant="caption" tone="muted">
        Saldo total al cierre de cada día. Solo lo pagado o recibido; las transferencias entre tus cuentas no lo cambian.
      </Text>
      </>
      )}
    </View>
  );
}

/**
 * Encabezado de sección plegable: tocar el título o la flecha pliega o despliega la sección.
 * `children` va debajo del título (la cifra principal, visible también plegada); `actions`, a la derecha.
 */
function SectionHead({
  title,
  collapsed,
  onToggle,
  children,
  actions,
}: {
  title: string;
  collapsed: boolean;
  onToggle: () => void;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <View style={styles.sectionHead}>
      <Pressable
        onPress={onToggle}
        style={styles.flex}
        accessibilityRole="button"
        accessibilityState={{ expanded: !collapsed }}
        accessibilityLabel={`${title}. ${collapsed ? 'Plegada' : 'Desplegada'}`}
        accessibilityHint={collapsed ? 'Despliega la sección' : 'Pliega la sección'}
      >
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {children}
      </Pressable>
      {collapsed ? null : actions}
      <IconButton
        icon={collapsed ? 'chevron-down' : 'chevron-up'}
        label={collapsed ? `Desplegar ${title}` : `Plegar ${title}`}
        onPress={onToggle}
      />
    </View>
  );
}

/** Anillo con el porcentaje en el centro. */
function PercentRing({ share, color, track }: { share: number; color: string; track: string }) {
  const size = 52;
  const stroke = 5;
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
      <Text variant="caption" tone="muted" tabular style={styles.ringText}>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, paddingRight: space.lg, minHeight: 56 },
  body: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.sm },
  sectionBox: { gap: space.sm, marginBottom: space.xl },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.xs },
  totalLine: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: 2 },
  chartBleed: { marginHorizontal: -space.md, marginVertical: space.xs },
  segment: { flexDirection: 'row', borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, padding: 4 },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  chartCard: { padding: space.md },
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth },
  catCard: { flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 76, paddingHorizontal: space.lg },
  catCardOn: { borderWidth: 1.5 },
  ring: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  ringText: { fontSize: 12 },
  section: { marginTop: space.lg },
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
  flowDetail: { padding: space.lg, gap: space.xs, marginTop: space.sm },
  flowLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: space.xs },
  comingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: 64,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
