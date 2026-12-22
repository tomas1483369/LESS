import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/design/components/Icon';
import { MonthStrip } from '@/design/components/MonthStrip';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { fontFamily, radius, space, typeScale } from '@/design/tokens';
import {
  currentYearMonth,
  dayLabel,
  monthLong,
  yearMonthOf,
  type YearMonth,
} from '@/domain/dates';
import { matchesSearch } from '@/domain/search';
import { CaptureLauncher } from '@/features/capture/CaptureLauncher';
import { useDataStore } from '@/features/data/store';
import { buildFeed, type FeedEntry } from '@/features/movements/feed';
import { FeedRow } from '@/features/movements/FeedRow';

type Item = { kind: 'day'; key: string; date: string } | { kind: 'entry'; key: string; entry: FeedEntry };

export default function MovementsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { movements, transfers, accounts, categories } = useDataStore();
  const [month, setMonth] = useState<YearMonth>(currentYearMonth);
  const [query, setQuery] = useState('');
  const searching = query.trim().length > 0;

  const monthsWithData = new Set(
    [...movements, ...transfers].map((m) => {
      const ym = yearMonthOf(m.date);
      return `${ym.year}-${ym.month}`;
    }),
  );
  // El mes más lejano con datos (p. ej. un pago programado), para que la franja también llegue.
  const latest = [...movements, ...transfers].reduce<YearMonth | undefined>((max, e) => {
    const ym = yearMonthOf(e.date);
    return !max || ym.year * 12 + ym.month > max.year * 12 + max.month ? ym : max;
  }, undefined);
  // El mes más antiguo con datos, para que la franja llegue hasta él.
  const earliest = [...movements, ...transfers].reduce<YearMonth | undefined>((min, e) => {
    const ym = yearMonthOf(e.date);
    return !min || ym.year * 12 + ym.month < min.year * 12 + min.month ? ym : min;
  }, undefined);
  const nameOf = (id: string) => accounts.find((a) => a.id === id)?.name ?? '';
  // Al buscar, se busca en todos los meses (nombre, nota, categoría, cuenta y monto).
  const inMonth = searching
    ? buildFeed(movements, transfers).filter((e) =>
        e.kind === 'movement'
          ? matchesSearch(
              [e.m.name, e.m.note, categories.find((c) => c.id === e.m.categoryId)?.name ?? '', nameOf(e.m.accountId), String(e.m.amount)],
              query,
            )
          : matchesSearch(['transferencia', e.t.note, nameOf(e.t.fromAccountId), nameOf(e.t.toAccountId), String(e.t.amount)], query),
      )
    : buildFeed(movements, transfers, { month });
  const items: Item[] = [];
  let lastDate = '';
  for (const e of inMonth) {
    if (e.date !== lastDate) {
      items.push({ kind: 'day', key: `d-${e.date}`, date: e.date });
      lastDate = e.date;
    }
    items.push({ kind: 'entry', key: e.id, entry: e });
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground }]}>
      <View style={[styles.header, { paddingTop: insets.top + space.lg }]}>
        <Text variant="title" accessibilityRole="header">
          Movimientos
        </Text>
        <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Icon name="search" size={18} color={colors.inkMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar movimientos"
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel="Buscar movimientos"
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.ink }]}
          />
          {searching ? (
            <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Borrar búsqueda" hitSlop={10}>
              <Icon name="x" size={18} color={colors.inkMuted} />
            </Pressable>
          ) : null}
        </View>
        {searching ? null : (
          <MonthStrip
            value={month}
            onChange={setMonth}
            from={earliest}
            to={latest}
            hasData={(ym) => monthsWithData.has(`${ym.year}-${ym.month}`)}
          />
        )}
        <View style={styles.filter}>
          {searching ? (
            <Text variant="label" tone="muted">
              En todos los meses
            </Text>
          ) : null}
          <Text variant="label" tone="muted">
            {inMonth.length} {searching ? (inMonth.length === 1 ? 'resultado' : 'resultados') : inMonth.length === 1 ? 'movimiento' : 'movimientos'}
          </Text>
        </View>
      </View>
      <FlatList
        data={items}
        keyExtractor={(i) => i.key}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="heading">{searching ? 'Sin resultados' : `Sin movimientos en ${monthLong(month.month)}`}</Text>
            <Text variant="bodyRegular" tone="muted" align="center">
              {searching
                ? 'Prueba con otra palabra o con el valor, por ejemplo «15000».'
                : 'Elige otro mes, o toca + justo después de pagar para registrar uno.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          if (item.kind === 'day') {
            return (
              <Text variant="label" tone="muted" accessibilityRole="header" style={styles.day}>
                {dayLabel(item.date)}
              </Text>
            );
          }
          return <FeedRow entry={item.entry} accounts={accounts} categories={categories} />;
        }}
      />
      <CaptureLauncher bottom={space.xl} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { paddingHorizontal: space.xl, paddingBottom: space.sm, gap: space.md },
  filter: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 48,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  searchInput: { flex: 1, fontFamily: fontFamily.medium, fontSize: typeScale.body.fontSize, paddingVertical: space.xs },
  content: { paddingHorizontal: space.xl, paddingBottom: 120 },
  day: { paddingTop: space.lg },
  empty: { alignItems: 'center', gap: space.sm, paddingTop: space.xxxl, paddingHorizontal: space.xl },
});
