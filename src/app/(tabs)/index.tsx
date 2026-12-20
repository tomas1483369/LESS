import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BalanceHero } from '@/design/components/BalanceHero';
import { TextButton } from '@/design/components/Buttons';
import { CaptureMenu } from '@/design/components/CaptureMenu';
import { Icon } from '@/design/components/Icon';
import { Snackbar } from '@/design/components/Snackbar';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { isSameMonth, longDate } from '@/domain/dates';
import { formatCOP } from '@/domain/money';
import { AccountStack } from '@/features/accounts/AccountStack';
import { useDemoStore } from '@/features/demo/store';
import { MovementList } from '@/features/movements/MovementList';

const RECENT_COUNT = 6;

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const store = useDemoStore();

  const monthly = store.movements.filter((m) => isSameMonth(m.date));
  const monthIncome = monthly.filter((m) => m.type === 'income').reduce((s, m) => s + m.amount, 0);
  const monthExpense = monthly.filter((m) => m.type === 'expense').reduce((s, m) => s + m.amount, 0);
  const recent = [...store.movements]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, RECENT_COUNT);

  const justAdded = store.justAdded;

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.sm }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.top}>
          <Text variant="label" tone="muted" style={styles.date}>
            {longDate()}
          </Text>
          <Pressable
            onPress={() => router.navigate('/mas')}
            accessibilityRole="button"
            accessibilityLabel="Tu perfil y ajustes"
            hitSlop={4}
            style={({ pressed }) => [
              styles.avatar,
              { backgroundColor: colors.surfaceRaised, borderColor: colors.hairline },
              pressed && styles.pressed,
            ]}
          >
            <Icon name="user" size={20} color={colors.inkMuted} />
          </Pressable>
        </View>

        <BalanceHero
          total={store.total}
          accountCount={store.accounts.length}
          monthIncome={monthIncome}
          monthExpense={monthExpense}
          note="Datos de ejemplo"
        />

        <View style={styles.sectionHead}>
          <Text variant="heading" accessibilityRole="header">
            Cuentas
          </Text>
        </View>

        <AccountStack accounts={store.accounts} balanceOf={store.balanceOf} size="compact" />

        <View style={styles.sectionHead}>
          <Text variant="heading" accessibilityRole="header">
            Movimientos recientes
          </Text>
          <TextButton label="Ver todos" onPress={() => router.navigate('/movimientos')} />
        </View>
        <MovementList movements={recent} accounts={store.accounts} categories={store.categories} />
      </ScrollView>

      <CaptureMenu
        bottom={space.xl}
        onSelect={(kind) =>
          router.push(kind === 'expense' ? '/registrar/gasto' : '/registrar/ingreso')
        }
      />

      {justAdded ? (
        <Snackbar
          key={justAdded.id}
          bottom={space.xl + 60 + space.md}
          message={`${justAdded.type === 'income' ? 'Ingreso' : 'Gasto'} de ${formatCOP(justAdded.amount)} registrado`}
          actionLabel="Deshacer"
          onAction={() => {
            store.removeMovement(justAdded.id);
            store.dismissJustAdded();
          }}
          onDismiss={store.dismissJustAdded}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: 120 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.xs,
    marginBottom: space.md,
    minHeight: 32,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  date: { flex: 1 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xxl,
    marginBottom: space.sm,
    paddingLeft: space.xs,
    minHeight: 40,
  },
});
