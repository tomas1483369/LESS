import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BalanceHero } from '@/design/components/BalanceHero';
import { TextButton } from '@/design/components/Buttons';
import { CaptureMenu } from '@/design/components/CaptureMenu';
import { Icon } from '@/design/components/Icon';
import { MonthPicker } from '@/design/components/MonthPicker';
import { Snackbar } from '@/design/components/Snackbar';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import {
  currentYearMonth,
  isInYearMonth,
  monthLong,
  sameYearMonth,
  yearMonthLabel,
  yearMonthOf,
  type YearMonth,
} from '@/domain/dates';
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

  const [month, setMonth] = useState<YearMonth>(currentYearMonth);
  const [pickerOpen, setPickerOpen] = useState(false);
  const isCurrent = sameYearMonth(month, currentYearMonth());

  // Al registrar un movimiento se vuelve al mes actual, donde aparece.
  const justAddedId = store.justAdded?.id;
  const [seenAddedId, setSeenAddedId] = useState(justAddedId);
  if (justAddedId !== seenAddedId) {
    setSeenAddedId(justAddedId);
    if (justAddedId && !isCurrent) setMonth(currentYearMonth());
  }

  const monthly = store.movements.filter((m) => isInYearMonth(m.date, month));
  const monthIncome = monthly.filter((m) => m.type === 'income').reduce((s, m) => s + m.amount, 0);
  const monthExpense = monthly.filter((m) => m.type === 'expense').reduce((s, m) => s + m.amount, 0);
  const sorted = [...monthly].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const shown = isCurrent ? sorted.slice(0, RECENT_COUNT) : sorted;
  const monthsWithData = new Set(
    store.movements.map((m) => {
      const ym = yearMonthOf(m.date);
      return `${ym.year}-${ym.month}`;
    }),
  );

  const justAdded = store.justAdded;

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.xs }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.top}>
          <View style={styles.monthRow}>
            <Pressable
              onPress={() => setPickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`Mes: ${monthLong(month.month)} de ${month.year}. Cambiar mes`}
              hitSlop={4}
              style={({ pressed }) => [
                styles.monthButton,
                { backgroundColor: colors.surfaceRaised, borderColor: colors.hairline },
                pressed && styles.pressed,
              ]}
            >
              <Text variant="body" weight="bold">
                {yearMonthLabel(month)}
              </Text>
              <Icon name="chevron-down" size={18} />
            </Pressable>
            {!isCurrent ? (
              <TextButton label="Volver a hoy" onPress={() => setMonth(currentYearMonth())} />
            ) : null}
          </View>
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
          monthIncome={monthIncome}
          monthExpense={monthExpense}
          period={isCurrent ? 'del mes' : `de ${monthLong(month.month)}`}
        />

        <View style={styles.sectionHead}>
          <Text variant="heading" accessibilityRole="header">
            Cuentas
          </Text>
        </View>

        <AccountStack accounts={store.accounts} balanceOf={store.balanceOf} size="compact" />

        <View style={styles.sectionHead}>
          <Text variant="heading" accessibilityRole="header">
            {isCurrent ? 'Movimientos recientes' : `Movimientos de ${monthLong(month.month)}`}
          </Text>
          <TextButton label="Ver todos" onPress={() => router.navigate('/movimientos')} />
        </View>
        {shown.length > 0 ? (
          <MovementList movements={shown} accounts={store.accounts} categories={store.categories} />
        ) : (
          <View style={styles.empty}>
            <Text variant="body">Sin movimientos en {monthLong(month.month)}</Text>
            <Text variant="caption" tone="muted" align="center">
              Elige otro mes o registra uno con +.
            </Text>
          </View>
        )}
      </ScrollView>

      <MonthPicker
        visible={pickerOpen}
        value={month}
        hasData={(ym) => monthsWithData.has(`${ym.year}-${ym.month}`)}
        onChange={setMonth}
        onClose={() => setPickerOpen(false)}
      />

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
    marginBottom: space.sm,
    minHeight: 40,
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
  monthRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  monthButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 40,
    paddingLeft: space.md + 2,
    paddingRight: space.sm + 2,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  empty: { alignItems: 'center', gap: space.xs, paddingVertical: space.xxl },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.xl,
    marginBottom: space.sm,
    paddingLeft: space.xs,
    minHeight: 40,
  },
});
