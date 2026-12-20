import { ScrollView, StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/design/components/ScreenHeader';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { accountInks, space } from '@/design/tokens';
import { formatCOP } from '@/domain/money';
import { AccountStack } from '@/features/accounts/AccountStack';
import { useDataStore } from '@/features/data/store';

export default function WalletScreen() {
  const { colors } = useTheme();
  const { accounts, balanceOf, total } = useDataStore();

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground }]}>
      <ScreenHeader title="Billetera" subtitle={`${formatCOP(total)} en ${accounts.length} cuentas`} />
      <ScrollView contentContainerStyle={styles.content}>
        <AccountStack accounts={accounts} balanceOf={balanceOf} />

        <Text variant="heading" accessibilityRole="header" style={styles.heading}>
          Todas las cuentas
        </Text>
        {accounts.map((a) => (
          <View key={a.id} style={[styles.row, { borderBottomColor: colors.hairline }]} accessible>
            <View style={[styles.swatch, { backgroundColor: accountInks[a.ink] }]} />
            <View style={styles.rowText}>
              <Text variant="body">{a.name}</Text>
              <Text variant="caption" tone="muted">
                {a.kind}
              </Text>
            </View>
            <Text variant="body" weight="bold" tabular>
              {formatCOP(balanceOf(a.id))}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxxl },
  heading: { marginTop: space.xxl, marginBottom: space.xs, paddingLeft: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 60,
    paddingHorizontal: space.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  swatch: { width: 28, height: 18, borderRadius: 4 },
  rowText: { flex: 1 },
});
