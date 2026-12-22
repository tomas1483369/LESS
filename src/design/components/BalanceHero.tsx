import { Pressable, StyleSheet, View } from 'react-native';

import { formatCOP, formatCOPDigits, HIDDEN_AMOUNT } from '@/domain/money';

import { useTheme } from '../theme';
import { radius, space } from '../tokens';
import { IconButton } from './Buttons';
import { Guilloche } from './Guilloche';
import { Icon } from './Icon';
import { Text } from './Text';

type BalanceHeroProps = {
  total: number;
  monthIncome: number;
  monthExpense: number;
  /** Periodo de los totales: «del mes» o «de noviembre». */
  period?: string;
  /** Montos ocultos (el ojito). */
  hidden: boolean;
  onToggleHidden: () => void;
  /** Abre las estadísticas. */
  onOpenStats: () => void;
  /** Abre el detalle de los gastos del mes por categoría. */
  onOpenExpenses?: () => void;
};

/**
 * Campo del saldo total: arriba «Saldo total» con el ojito y el acceso a
 * estadísticas; la cifra se lee como el numeral de un billete, con el «$» a la derecha.
 */
export function BalanceHero({
  total,
  monthIncome,
  monthExpense,
  period = 'del mes',
  hidden,
  onToggleHidden,
  onOpenStats,
  onOpenExpenses,
}: BalanceHeroProps) {
  const { colors } = useTheme();
  const negative = total < 0;

  return (
    <View style={[styles.field, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <Guilloche cx={330} cy={30} rings={18} step={8} color={colors.guilloche} />
      <Guilloche cx={-10} cy={210} rings={12} step={11} color={colors.guilloche} />

      <View style={styles.top}>
        <View style={styles.label}>
          <Text variant="label" tone="muted">
            Saldo total
          </Text>
          <IconButton
            icon={hidden ? 'eye-off' : 'eye'}
            label={hidden ? 'Mostrar montos' : 'Ocultar montos'}
            onPress={onToggleHidden}
            style={styles.smallButton}
          />
        </View>
        <IconButton icon="bar-chart-2" label="Ver estadísticas" onPress={onOpenStats} />
      </View>

      <View
        style={styles.numeralRow}
        accessible
        accessibilityLabel={hidden ? 'Saldo total oculto' : `Saldo total ${formatCOP(total)}`}
      >
        <Text
          variant="numeral"
          tabular
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.25}
          style={styles.numeral}
        >
          {hidden ? '••••••' : `${negative ? '\u2212' : ''}${formatCOPDigits(total)}`}
        </Text>
        <Text variant="title" weight="bold" style={styles.currency} tabular>
          $
        </Text>
      </View>

      <View style={[styles.split, { borderTopColor: colors.hairline }]}>
        <View
          style={styles.splitCell}
          accessible
          accessibilityLabel={`Ingresos ${period}: ${hidden ? 'oculto' : formatCOP(monthIncome)}`}
        >
          <Text variant="caption" tone="muted">
            Ingresos {period}
          </Text>
          <Text variant="body" weight="bold" tone="income" tabular>
            {hidden ? HIDDEN_AMOUNT : formatCOP(monthIncome, 'always')}
          </Text>
        </View>
        <Pressable
          style={styles.splitCell}
          onPress={onOpenExpenses}
          disabled={!onOpenExpenses}
          accessibilityRole={onOpenExpenses ? 'button' : undefined}
          accessibilityLabel={`Gastos ${period}: ${hidden ? 'oculto' : formatCOP(monthExpense)}`}
          accessibilityHint={onOpenExpenses ? 'Muestra el presupuesto y los gastos por categoría' : undefined}
          hitSlop={8}
        >
          <View style={styles.label}>
            <Text variant="caption" tone="muted">
              Gastos {period}
            </Text>
            {onOpenExpenses ? <Icon name="chevron-right" size={14} color={colors.inkMuted} /> : null}
          </View>
          <Text variant="body" weight="bold" tabular>
            {hidden ? HIDDEN_AMOUNT : formatCOP(-monthExpense)}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    borderRadius: radius.xxl,
    borderWidth: StyleSheet.hairlineWidth,
    paddingLeft: space.xl,
    paddingRight: space.sm,
    paddingTop: space.xs,
    paddingBottom: space.md,
    overflow: 'hidden',
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { flexDirection: 'row', alignItems: 'center', gap: space.xxs },
  smallButton: { width: 36, height: 36 },
  numeralRow: { flexDirection: 'row', alignItems: 'flex-start', paddingRight: space.md },
  currency: { marginTop: 6, marginLeft: space.xs },
  numeral: { flexShrink: 1 },
  split: {
    flexDirection: 'row',
    marginTop: space.md,
    marginRight: space.md,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: space.xxl,
  },
  splitCell: { gap: space.xxs },
});
