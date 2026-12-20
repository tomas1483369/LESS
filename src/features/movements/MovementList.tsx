import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { MovementRow } from '@/design/components/MovementRow';
import { Text } from '@/design/components/Text';
import { space } from '@/design/tokens';
import { dayLabel } from '@/domain/dates';
import type { Account, Category, Movement } from '@/features/data/store';

type Props = {
  movements: Movement[];
  accounts: Account[];
  categories: Category[];
};

/** Movimientos agrupados por día, del más reciente al más antiguo. */
export function MovementList({ movements, accounts, categories }: Props) {
  const router = useRouter();
  const sorted = [...movements].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const groups: { date: string; items: Movement[] }[] = [];
  for (const m of sorted) {
    const last = groups[groups.length - 1];
    if (last && last.date === m.date) last.items.push(m);
    else groups.push({ date: m.date, items: [m] });
  }

  return (
    <View>
      {groups.map((g) => (
        <View key={g.date} style={styles.group}>
          <Text variant="label" tone="muted" accessibilityRole="header">
            {dayLabel(g.date)}
          </Text>
          {g.items.map((m) => {
            const account = accounts.find((a) => a.id === m.accountId);
            const category = categories.find((c) => c.id === m.categoryId);
            return (
              <MovementRow
                key={m.id}
                title={m.name || category?.name || 'Movimiento'}
                categoryName={category?.name ?? 'Sin categoría'}
                categoryIcon={category?.icon ?? 'circle'}
                categoryTone={category?.tone ?? 'pizarra'}
                accountName={account?.name ?? 'Cuenta'}
                accountInk={account?.ink ?? 'acero'}
                type={m.type}
                amount={m.amount}
                paid={m.paid}
                onPress={() => router.push({ pathname: '/movimiento/[id]', params: { id: m.id } })}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { paddingTop: space.md },
});
