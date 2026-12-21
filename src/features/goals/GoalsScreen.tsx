import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categorySolid, radius, space } from '@/design/tokens';
import { goalProgress, goalSaved } from '@/domain/goals';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { useDataStore } from '@/features/data/store';
import { useGoBack } from '@/features/navigation/useGoBack';
import { useHideBalances } from '@/features/prefs/useHideBalances';

import { goalStatusLine } from './status';

/** Metas de ahorro (decisión 0026): lista con lo que llevas de cada una. */
export function GoalsScreen() {
  const router = useRouter();
  const goBack = useGoBack('/mas');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { goals, goalContributions } = useDataStore();
  const [hidden] = useHideBalances();
  const money = (v: number) => (hidden ? HIDDEN_AMOUNT : formatCOP(v));

  const rows = goals.map((g) => {
    const saved = goalSaved(goalContributions.filter((c) => c.goalId === g.id));
    return { goal: g, progress: goalProgress(g.target, saved, g.deadline) };
  });
  const totalSaved = rows.reduce((s, r) => s + r.progress.saved, 0);

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => goBack()} />
        <Text variant="title" accessibilityRole="header" style={styles.flex}>
          Metas de ahorro
        </Text>
        <IconButton icon="plus" label="Nueva meta" onPress={() => router.push('/meta/nueva')} />
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        {rows.length === 0 ? (
          <View style={styles.empty}>
            <Text variant="heading" align="center">
              Ahorra para lo que importa
            </Text>
            <Text variant="bodyRegular" tone="muted" align="center">
              Crea una meta —un viaje, un computador, un fondo para emergencias— y ve sumando lo que apartas. LESS te dice cuánto
              falta y cuánto ahorrar cada mes.
            </Text>
            <PrimaryButton label="Crear mi primera meta" onPress={() => router.push('/meta/nueva')} />
          </View>
        ) : (
          <>
            <View style={[styles.card, styles.total, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
              <Text variant="label" tone="muted">
                Llevas ahorrado
              </Text>
              <Text variant="title" tabular>
                {money(totalSaved)}
              </Text>
              <Text variant="caption" tone="muted">
                En {rows.length} {rows.length === 1 ? 'meta' : 'metas'}. Es un registro aparte: no cambia el saldo de tus cuentas.
              </Text>
            </View>
            {rows.map(({ goal, progress }) => {
              const color = categorySolid[goal.tone].bg;
              return (
                <Pressable
                  key={goal.id}
                  onPress={() => router.push({ pathname: '/meta/[id]', params: { id: goal.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${goal.name}: ${money(progress.saved)} de ${money(goal.target)}, ${progress.percent} por ciento. ${goalStatusLine(progress, goal.deadline, money)}`}
                  style={({ pressed }) => [
                    styles.card,
                    styles.goal,
                    { backgroundColor: colors.surface, borderColor: progress.done ? colors.income : colors.hairline },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.goalTop}>
                    <CategoryBadge icon={goal.icon} tone={goal.tone} size={44} />
                    <View style={styles.flex}>
                      <Text variant="body" weight="bold" numberOfLines={1}>
                        {goal.name}
                      </Text>
                      <Text variant="caption" tone="muted" tabular>
                        {money(progress.saved)} de {money(goal.target)}
                      </Text>
                    </View>
                    <Text variant="heading" tabular style={{ color: progress.done ? colors.income : color }}>
                      {progress.percent}%
                    </Text>
                  </View>
                  <View style={[styles.track, { backgroundColor: colors.hairline }]}>
                    <View style={[styles.fill, { width: `${progress.percent}%`, backgroundColor: progress.done ? colors.income : color }]} />
                  </View>
                  <Text variant="caption" tone={progress.done ? 'income' : progress.overdue ? 'error' : 'muted'}>
                    {goalStatusLine(progress, goal.deadline, money)}
                  </Text>
                </Pressable>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 56 },
  body: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.sm },
  empty: { alignItems: 'stretch', gap: space.md, paddingTop: space.xxxl, paddingHorizontal: space.md },
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth },
  total: { padding: space.lg, gap: 2, marginBottom: space.xs },
  goal: { padding: space.md, gap: space.sm, borderWidth: 1 },
  goalTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.pill },
  pressed: { opacity: 0.8 },
});
