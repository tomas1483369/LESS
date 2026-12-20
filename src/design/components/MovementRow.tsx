import { StyleSheet, View } from 'react-native';

import { formatCOP } from '@/domain/money';

import { useTheme } from '../theme';
import { accountInks, radius, space, type AccountInk } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type MovementRowProps = {
  title: string;
  categoryName: string;
  categoryIcon: IconName;
  accountName: string;
  accountInk: AccountInk;
  type: 'expense' | 'income';
  amount: number;
};

/** Fila de movimiento. Densa a propósito: los movimientos son filas, nunca tarjetas. */
export function MovementRow({
  title,
  categoryName,
  categoryIcon,
  accountName,
  accountInk,
  type,
  amount,
}: MovementRowProps) {
  const { colors } = useTheme();
  const signed = type === 'income' ? amount : -amount;

  return (
    <View
      style={[styles.row, { borderBottomColor: colors.hairline }]}
      accessible
      accessibilityLabel={`${title}, ${type === 'income' ? 'ingreso' : 'gasto'} de ${formatCOP(amount)}, ${categoryName}, ${accountName}`}
    >
      <View style={[styles.icon, { backgroundColor: colors.surfaceRaised, borderColor: colors.hairline }]}>
        <Icon name={categoryIcon} size={18} color={colors.ink} />
      </View>
      <View style={styles.text}>
        <Text variant="body" numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.meta}>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {categoryName}
          </Text>
          <View style={[styles.inkDot, { backgroundColor: accountInks[accountInk] }]} />
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {accountName}
          </Text>
        </View>
      </View>
      <Text variant="body" weight="bold" tabular tone={type === 'income' ? 'income' : 'ink'}>
        {formatCOP(signed, 'always')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 60,
    paddingVertical: space.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  inkDot: { width: 7, height: 7, borderRadius: 2 },
});
