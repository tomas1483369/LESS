import { StyleSheet, View } from 'react-native';

import { formatCOP, formatCOPDigits } from '@/domain/money';

import { useTheme } from '../theme';
import { radius, space } from '../tokens';
import { Guilloche } from './Guilloche';
import { Text } from './Text';

type BalanceHeroProps = {
  total: number;
  accountCount: number;
  monthIncome: number;
  monthExpense: number;
  /** Aclaración breve junto al número de cuentas (p. ej. «Datos de ejemplo»). */
  note?: string;
};

/** Campo del saldo total: la cifra se lee como el numeral de un billete. */
export function BalanceHero({ total, accountCount, monthIncome, monthExpense, note }: BalanceHeroProps) {
  const { colors } = useTheme();
  const negative = total < 0;

  return (
    <View
      style={[styles.field, { backgroundColor: colors.surface, borderColor: colors.hairline }]}
      accessible
      accessibilityLabel={`Saldo total ${formatCOP(total)} en ${accountCount} cuentas. Este mes: ingresos ${formatCOP(monthIncome)}, gastos ${formatCOP(monthExpense)}.`}
    >
      <Guilloche cx={330} cy={30} rings={18} step={8} color={colors.guilloche} />
      <Guilloche cx={-10} cy={210} rings={12} step={11} color={colors.guilloche} />

      <View style={styles.numeralRow}>
        <Text variant="title" weight="bold" style={styles.currency} tabular>
          {negative ? '\u2212$' : '$'}
        </Text>
        <Text
          variant="numeral"
          tabular
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.25}
          style={styles.numeral}
        >
          {formatCOPDigits(total)}
        </Text>
      </View>
      <Text variant="label" tone="muted">
        Disponible en {accountCount} cuentas{note ? ` · ${note}` : ''}
      </Text>

      <View style={[styles.split, { borderTopColor: colors.hairline }]}>
        <View style={styles.splitCell}>
          <Text variant="caption" tone="muted">
            Ingresos del mes
          </Text>
          <Text variant="body" weight="bold" tone="income" tabular>
            {formatCOP(monthIncome, 'always')}
          </Text>
        </View>
        <View style={styles.splitCell}>
          <Text variant="caption" tone="muted">
            Gastos del mes
          </Text>
          <Text variant="body" weight="bold" tabular>
            {formatCOP(-monthExpense)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    borderRadius: radius.xxl,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space.xl,
    paddingTop: space.xl,
    paddingBottom: space.lg,
    overflow: 'hidden',
  },
  numeralRow: { flexDirection: 'row', alignItems: 'flex-start' },
  currency: { marginTop: 6, marginRight: space.xs },
  numeral: { flexShrink: 1 },
  split: {
    flexDirection: 'row',
    marginTop: space.lg,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: space.xxl,
  },
  splitCell: { gap: space.xxs },
});
