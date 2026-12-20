import { StyleSheet, View } from 'react-native';

import { formatCOP } from '@/domain/money';

import { useTheme } from '../theme';
import { accountInks, categoryTones, radius, space, type AccountInk, type CategoryTone } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type MovementRowProps = {
  title: string;
  categoryName: string;
  categoryIcon: IconName;
  categoryTone: CategoryTone;
  accountName: string;
  accountInk: AccountInk;
  type: 'expense' | 'income';
  amount: number;
  /** Pendiente: aún no pagado o no recibido. */
  paid: boolean;
};

/** Fila de movimiento. Densa a propósito: los movimientos son filas, nunca tarjetas. */
export function MovementRow({
  title,
  categoryName,
  categoryIcon,
  categoryTone,
  accountName,
  accountInk,
  type,
  amount,
  paid,
}: MovementRowProps) {
  const { colors, scheme } = useTheme();
  const tone = categoryTones[categoryTone][scheme];
  const signed = type === 'income' ? amount : -amount;

  return (
    <View
      style={[styles.row, { borderBottomColor: colors.hairline }]}
      accessible
      accessibilityLabel={`${title}, ${type === 'income' ? 'ingreso' : 'gasto'} de ${formatCOP(amount)}, ${categoryName}, ${accountName}${paid ? '' : ', pendiente'}`}
    >
      <View style={[styles.icon, { backgroundColor: tone.bg }]}>
        <Icon name={categoryIcon} size={18} color={tone.fg} />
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
      <View style={styles.amount}>
        <Text
          variant="body"
          weight="bold"
          tabular
          tone={!paid ? 'muted' : type === 'income' ? 'income' : 'ink'}
        >
          {formatCOP(signed, 'always')}
        </Text>
        {paid ? (
          <Icon name="check-circle" size={16} color={colors.income} />
        ) : (
          <View style={[styles.pending, { borderColor: colors.inkMuted }]}>
            <Text variant="caption" tone="muted">
              Pendiente
            </Text>
          </View>
        )}
      </View>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  amount: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
  pending: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    paddingVertical: 1,
  },
  inkDot: { width: 7, height: 7, borderRadius: 2 },
});
