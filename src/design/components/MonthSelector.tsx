import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  currentYearMonth,
  monthLong,
  sameYearMonth,
  yearMonthLabel,
  type YearMonth,
} from '@/domain/dates';

import { useTheme } from '../theme';
import { radius, space } from '../tokens';
import { TextButton } from './Buttons';
import { Icon } from './Icon';
import { MonthPicker } from './MonthPicker';
import { Text } from './Text';

type Props = {
  value: YearMonth;
  onChange: (ym: YearMonth) => void;
  /** Meses con movimientos; se marcan en la hoja. */
  hasData: (ym: YearMonth) => boolean;
};

/** «dic 2026 ▾» y, si no es el mes actual, «Volver a hoy». Abre la hoja de meses. */
export function MonthSelector({ value, onChange, hasData }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const isCurrent = sameYearMonth(value, currentYearMonth());

  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Mes: ${monthLong(value.month)} de ${value.year}. Cambiar mes`}
        hitSlop={4}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: colors.surface, borderColor: colors.hairline },
          pressed && styles.pressed,
        ]}
      >
        <Text variant="body" weight="bold">
          {yearMonthLabel(value)}
        </Text>
        <Icon name="chevron-down" size={18} />
      </Pressable>
      {!isCurrent ? <TextButton label="Volver a hoy" onPress={() => onChange(currentYearMonth())} /> : null}
      <MonthPicker
        visible={open}
        value={value}
        hasData={hasData}
        onChange={onChange}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 40,
    paddingLeft: space.md + 2,
    paddingRight: space.sm + 2,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pressed: { opacity: 0.6 },
});
