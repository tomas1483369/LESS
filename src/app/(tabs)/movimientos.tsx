import { useRouter } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';

import { CaptureMenu } from '@/design/components/CaptureMenu';
import { MovementRow } from '@/design/components/MovementRow';
import { ScreenHeader } from '@/design/components/ScreenHeader';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { space } from '@/design/tokens';
import { dayLabel } from '@/domain/dates';
import { useDemoStore, type Movement } from '@/features/demo/store';

type Item = { kind: 'day'; key: string; date: string } | { kind: 'movement'; key: string; m: Movement };

export default function MovementsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { movements, accounts, categories } = useDemoStore();

  const sorted = [...movements].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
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
      <ScreenHeader title="Movimientos" subtitle={`${movements.length} registrados`} />
      <FlatList
        data={items}
        keyExtractor={(i) => i.key}
        contentContainerStyle={styles.content}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="heading">Aún no hay movimientos</Text>
            <Text variant="bodyRegular" tone="muted" align="center">
              Toca + justo después de pagar. Registrar un gasto toma unos segundos.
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
              title={item.m.note || category?.name || 'Movimiento'}
              categoryName={category?.name ?? 'Sin categoría'}
              categoryIcon={category?.icon ?? 'circle'}
              accountName={account?.name ?? 'Cuenta'}
              accountInk={account?.ink ?? 'acero'}
              type={item.m.type}
              amount={item.m.amount}
            />
          );
        }}
      />
      <CaptureMenu
        bottom={space.xl}
        onSelect={(kind) =>
          router.push(kind === 'expense' ? '/registrar/gasto' : '/registrar/ingreso')
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: space.xl, paddingBottom: 120 },
  day: { paddingTop: space.lg },
  empty: { alignItems: 'center', gap: space.sm, paddingTop: space.xxxl, paddingHorizontal: space.xl },
});
