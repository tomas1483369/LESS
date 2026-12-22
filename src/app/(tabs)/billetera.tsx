import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { TextButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { ScreenHeader } from '@/design/components/ScreenHeader';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { accountInks, space } from '@/design/tokens';
import { formatCOP } from '@/domain/money';
import { AccountStack } from '@/features/accounts/AccountStack';
import { useDataStore } from '@/features/data/store';

export default function WalletScreen() {
  const { colors } = useTheme();
  const router = useRouter();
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
          <Pressable
            key={a.id}
            onPress={() => router.push({ pathname: '/cuenta/[id]', params: { id: a.id } })}
            accessibilityRole="button"
            accessibilityLabel={`${a.name}, ${a.kind}, saldo ${formatCOP(balanceOf(a.id))}. Editar`}
            android_ripple={{ color: colors.hairline }}
            style={({ pressed }) => [styles.row, { borderBottomColor: colors.hairline }, pressed && styles.pressed]}
          >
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
            <Icon name="chevron-right" size={18} color={colors.inkMuted} />
          </Pressable>
        ))}
        <View style={styles.newAccount}>
          <TextButton label="Nueva cuenta" onPress={() => router.push('/cuenta/nueva')} />
        </View>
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
  pressed: { opacity: 0.7 },
  newAccount: { alignItems: 'flex-start', paddingHorizontal: space.xs, paddingTop: space.md },
});
