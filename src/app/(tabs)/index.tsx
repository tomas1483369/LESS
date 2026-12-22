import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BalanceHero } from '@/design/components/BalanceHero';
import { IconButton } from '@/design/components/Buttons';
import { MonthStrip } from '@/design/components/MonthStrip';
import { Snackbar } from '@/design/components/Snackbar';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { space } from '@/design/tokens';
import {
  currentYearMonth,
  isInYearMonth,
  monthLong,
  sameYearMonth,
  yearMonthOf,
  type YearMonth,
} from '@/domain/dates';
import { formatCOP } from '@/domain/money';
import { AccountStack } from '@/features/accounts/AccountStack';
import { BackupNudge } from '@/features/backup/BackupNudge';
import { RecapNudge } from '@/features/recap/RecapNudge';
import { CaptureLauncher } from '@/features/capture/CaptureLauncher';
import { BudgetSheet } from '@/features/budgets/BudgetSheet';
import { useDataStore } from '@/features/data/store';
import { buildFeed } from '@/features/movements/feed';
import { MovementList } from '@/features/movements/MovementList';
import { useHideBalances } from '@/features/prefs/useHideBalances';

const RECENT_COUNT = 6;

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const store = useDataStore();

  const [month, setMonth] = useState<YearMonth>(currentYearMonth);
  const [accountsCollapsed, setAccountsCollapsed] = useState(false);
  const [expensesOpen, setExpensesOpen] = useState(false);
  const [hideBalances, toggleHideBalances] = useHideBalances();
  const isCurrent = sameYearMonth(month, currentYearMonth());

  // Al registrar un movimiento se vuelve al mes actual, donde aparece.
  const justAddedId = store.justAdded?.id;
  const [seenAddedId, setSeenAddedId] = useState(justAddedId);
  if (justAddedId !== seenAddedId) {
    setSeenAddedId(justAddedId);
    if (justAddedId && !isCurrent) setMonth(currentYearMonth());
  }

  const monthly = store.movements.filter((m) => isInYearMonth(m.date, month));
  const monthlyPaid = monthly.filter((m) => m.paid);
  const monthIncome = monthlyPaid.filter((m) => m.type === 'income').reduce((s, m) => s + m.amount, 0);
  const monthExpense = monthlyPaid.filter((m) => m.type === 'expense').reduce((s, m) => s + m.amount, 0);
  // Movimientos y transferencias del mes; en el mes actual, solo los más recientes.
  const shown = buildFeed(store.movements, store.transfers, { month, limit: isCurrent ? RECENT_COUNT : undefined });
  const monthsWithData = new Set(
    [...store.movements, ...store.transfers].map((e) => {
      const ym = yearMonthOf(e.date);
      return `${ym.year}-${ym.month}`;
    }),
  );

  const justAdded = store.justAdded;
  // El mes más lejano con datos (p. ej. un pago programado), para que la franja también llegue.
  const latest = [...store.movements, ...store.transfers].reduce<YearMonth | undefined>((max, e) => {
    const ym = yearMonthOf(e.date);
    return !max || ym.year * 12 + ym.month > max.year * 12 + max.month ? ym : max;
  }, undefined);
  // El mes más antiguo con datos, para que la franja llegue hasta él.
  const earliest = [...store.movements, ...store.transfers].reduce<YearMonth | undefined>((min, e) => {
    const ym = yearMonthOf(e.date);
    return !min || ym.year * 12 + ym.month < min.year * 12 + min.month ? ym : min;
  }, undefined);

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.xs }]}
        showsVerticalScrollIndicator={false}
      >
        <MonthStrip
          value={month}
          onChange={setMonth}
          from={earliest}
          to={latest}
          hasData={(ym) => monthsWithData.has(`${ym.year}-${ym.month}`)}
        />

        <BalanceHero
          total={store.total}
          monthIncome={monthIncome}
          monthExpense={monthExpense}
          period={isCurrent ? 'del mes' : `de ${monthLong(month.month)}`}
          hidden={hideBalances}
          onToggleHidden={toggleHideBalances}
          onOpenStats={() => router.push('/estadisticas')}
          onOpenExpenses={() => setExpensesOpen(true)}
        />

        {isCurrent ? <RecapNudge /> : null}
        {isCurrent ? <BackupNudge /> : null}

        <View style={styles.sectionHead}>
          <Text variant="heading" accessibilityRole="header">
            Cuentas
          </Text>
          <IconButton
            icon={accountsCollapsed ? 'maximize-2' : 'minimize-2'}
            label={accountsCollapsed ? 'Expandir tarjetas' : 'Minimizar tarjetas'}
            selected={accountsCollapsed}
            onPress={() => setAccountsCollapsed((c) => !c)}
          />
        </View>

        <AccountStack
          accounts={store.accounts}
          balanceOf={store.balanceOf}
          size="compact"
          collapsed={accountsCollapsed}
          hidden={hideBalances}
        />

        {shown.length > 0 ? (
          <MovementList entries={shown} accounts={store.accounts} categories={store.categories} />
        ) : (
          <View style={styles.empty}>
            <Text variant="body">Sin movimientos en {monthLong(month.month)}</Text>
            <Text variant="caption" tone="muted" align="center">
              Elige otro mes o registra uno con +.
            </Text>
          </View>
        )}
      </ScrollView>

      <BudgetSheet
        visible={expensesOpen}
        month={month}
        hidden={hideBalances}
        onClose={() => setExpensesOpen(false)}
        onOpenStats={() => {
          setExpensesOpen(false);
          router.push('/estadisticas');
        }}
      />

      <CaptureLauncher bottom={space.xl} />

      {justAdded ? (
        <Snackbar
          key={justAdded.id}
          bottom={space.xl + 60 + space.md}
          title={justAdded.type === 'income' ? 'Ingreso registrado' : 'Gasto registrado'}
          message={[
            formatCOP(justAdded.amount),
            store.categories.find((c) => c.id === justAdded.categoryId)?.name,
            justAdded.paid ? null : 'pendiente',
          ]
            .filter(Boolean)
            .join(' · ')}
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
  empty: { alignItems: 'center', gap: space.xs, paddingVertical: space.xxl },
  // Encabezado «Cuentas» pegado al saldo, con un aire parecido al que hay entre las tarjetas y los movimientos.
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.sm,
    marginBottom: space.xxs,
    paddingLeft: space.xs,
    minHeight: 40,
  },
});
