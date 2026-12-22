import { StyleSheet, View } from 'react-native';

import { Text } from '@/design/components/Text';
import { space } from '@/design/tokens';
import { dayLabel } from '@/domain/dates';
import type { Account, Category } from '@/features/data/store';

import type { FeedEntry } from './feed';
import { FeedRow } from './FeedRow';

type Props = {
  /** Ya ordenadas del más reciente al más antiguo (`buildFeed`). */
  entries: FeedEntry[];
  accounts: Account[];
  categories: Category[];
};

/** Movimientos y transferencias agrupados por día. */
export function MovementList({ entries, accounts, categories }: Props) {
  const groups: { date: string; items: FeedEntry[] }[] = [];
  for (const e of entries) {
    const last = groups[groups.length - 1];
    if (last && last.date === e.date) last.items.push(e);
    else groups.push({ date: e.date, items: [e] });
  }

  return (
    <View>
      {groups.map((g) => (
        <View key={g.date} style={styles.group}>
          <Text variant="label" tone="muted" accessibilityRole="header">
            {dayLabel(g.date)}
          </Text>
          {g.items.map((e) => (
            <FeedRow key={e.id} entry={e} accounts={accounts} categories={categories} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { paddingTop: space.md },
});
