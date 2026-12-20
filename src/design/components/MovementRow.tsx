import { Pressable, StyleSheet, View } from 'react-native';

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
  /** `transfer`: entre cuentas propias; el monto va sin signo (no es gasto ni ingreso). */
  type: 'expense' | 'income' | 'transfer';
  amount: number;
  /** Pendiente: aún no pagado o no recibido. */
  paid: boolean;
  /** Si se pasa, la fila se puede tocar (para editar el movimiento). */
  onPress?: () => void;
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
  onPress,
}: MovementRowProps) {
  const { colors, scheme } = useTheme();
  const tone = categoryTones[categoryTone][scheme];
  const signed = type === 'income' ? amount : -amount;
  const isTransfer = type === 'transfer';

  const kindLabel = isTransfer ? 'transferencia' : type === 'income' ? 'ingreso' : 'gasto';
  const label = `${title}, ${kindLabel} de ${formatCOP(amount)}, ${categoryName}, ${accountName}${paid ? '' : ', pendiente'}`;
  const rowStyle = [styles.row, { borderBottomColor: colors.hairline }];
  const content = (
    <>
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
          {isTransfer ? formatCOP(amount, 'never') : formatCOP(signed, 'always')}
        </Text>
        <Icon
          name={isTransfer ? 'repeat' : paid ? 'check-circle' : 'clock'}
          size={16}
          color={isTransfer || !paid ? colors.inkMuted : colors.income}
        />
      </View>
    </>
  );

  if (!onPress) {
    return (
      <View style={rowStyle} accessible accessibilityLabel={label}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}. Editar`}
      android_ripple={{ color: colors.hairline }}
      style={({ pressed }) => [rowStyle, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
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
  inkDot: { width: 7, height: 7, borderRadius: 2 },
});
