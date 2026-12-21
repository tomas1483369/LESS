import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { MonthSelector } from '@/design/components/MonthSelector';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { fontFamily, radius, space, typeScale } from '@/design/tokens';
import {
  currentYearMonth,
  dayLabel,
  sameYearMonth,
  monthLong,
  yearMonthOf,
  type YearMonth,
} from '@/domain/dates';
import { matchesSearch } from '@/domain/search';
import { MonthSwipe } from '@/features/navigation/MonthSwipe';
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
            placeholder="Buscar por nombre, nota, categoría o valor"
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
        <View style={styles.filter}>
          {searching ? (
            <Text variant="label" tone="muted">
              En todos los meses
            </Text>
          ) : (
            <MonthSelector
              value={month}
              onChange={setMonth}
              hasData={(ym) => monthsWithData.has(`${ym.year}-${ym.month}`)}
            />
          )}
          {!searching && !sameYearMonth(month, currentYearMonth()) ? (
            <TextButton label="Volver a hoy" onPress={() => setMonth(currentYearMonth())} />
          ) : null}
          <Text variant="label" tone="muted">
            {inMonth.length} {searching ? (inMonth.length === 1 ? 'resultado' : 'resultados') : inMonth.length === 1 ? 'movimiento' : 'movimientos'}
          </Text>
        </View>
      </View>
      <MonthSwipe month={month} onChange={setMonth}>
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
      </MonthSwipe>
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
