import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MonthSelector } from '@/design/components/MonthSelector';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { space } from '@/design/tokens';
import {
  currentYearMonth,
  dayLabel,
  monthLong,
  yearMonthOf,
  type YearMonth,
} from '@/domain/dates';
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

  const monthsWithData = new Set(
    [...movements, ...transfers].map((m) => {
      const ym = yearMonthOf(m.date);
      return `${ym.year}-${ym.month}`;
    }),
  );
  const inMonth = buildFeed(movements, transfers, { month });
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
        <View style={styles.filter}>
          <MonthSelector
            value={month}
            onChange={setMonth}
            hasData={(ym) => monthsWithData.has(`${ym.year}-${ym.month}`)}
          />
          <Text variant="label" tone="muted">
            {inMonth.length} {inMonth.length === 1 ? 'movimiento' : 'movimientos'}
          </Text>
        </View>
      </View>
      <FlatList
        data={items}
        keyExtractor={(i) => i.key}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="heading">Sin movimientos en {monthLong(month.month)}</Text>
            <Text variant="bodyRegular" tone="muted" align="center">
              Elige otro mes, o toca + justo después de pagar para registrar uno.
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
  content: { paddingHorizontal: space.xl, paddingBottom: 120 },
  day: { paddingTop: space.lg },
  empty: { alignItems: 'center', gap: space.sm, paddingTop: space.xxxl, paddingHorizontal: space.xl },
});
