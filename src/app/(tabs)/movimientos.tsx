import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MovementRow } from '@/design/components/MovementRow';
import { MonthSelector } from '@/design/components/MonthSelector';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { space } from '@/design/tokens';
import {
  currentYearMonth,
  dayLabel,
  isInYearMonth,
  monthLong,
  yearMonthOf,
  type YearMonth,
} from '@/domain/dates';
import { CaptureLauncher } from '@/features/capture/CaptureLauncher';
import { useDataStore, type Movement } from '@/features/data/store';

type Item = { kind: 'day'; key: string; date: string } | { kind: 'movement'; key: string; m: Movement };

export default function MovementsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { movements, accounts, categories } = useDataStore();
  const router = useRouter();
  const [month, setMonth] = useState<YearMonth>(currentYearMonth);

  const monthsWithData = new Set(
    movements.map((m) => {
      const ym = yearMonthOf(m.date);
      return `${ym.year}-${ym.month}`;
    }),
  );
  const inMonth = movements.filter((m) => isInYearMonth(m.date, month));
  const sorted = [...inMonth].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const items: Item[] = [];
  let lastDate = '';
  for (const m of sorted) {
    if (m.date !== lastDate) {
      items.push({ kind: 'day', key: `d-${m.date}`, date: m.date });
      lastDate = m.date;
    }
    items.push({ kind: 'movement', key: m.id, m });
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
          const account = accounts.find((a) => a.id === item.m.accountId);
          const category = categories.find((c) => c.id === item.m.categoryId);
          return (
            <MovementRow
              title={item.m.name || category?.name || 'Movimiento'}
              categoryName={category?.name ?? 'Sin categoría'}
              categoryIcon={category?.icon ?? 'circle'}
              categoryTone={category?.tone ?? 'pizarra'}
              accountName={account?.name ?? 'Cuenta'}
              accountInk={account?.ink ?? 'acero'}
              type={item.m.type}
              amount={item.m.amount}
              paid={item.m.paid}
              onPress={() => router.push({ pathname: '/movimiento/[id]', params: { id: item.m.id } })}
            />
          );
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
