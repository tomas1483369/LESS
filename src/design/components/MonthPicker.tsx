import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  currentYearMonth,
  isAfterYearMonth,
  monthLong,
  monthShort,
  sameYearMonth,
  type YearMonth,
} from '@/domain/dates';

import { useTheme } from '../theme';
import { radius, space } from '../tokens';
import { IconButton } from './Buttons';
import { Text } from './Text';

type Props = {
  visible: boolean;
  value: YearMonth;
  /** Meses que tienen movimientos; se marcan con un punto. */
  hasData: (ym: YearMonth) => boolean;
  onChange: (ym: YearMonth) => void;
  onClose: () => void;
};

/**
 * Hoja inferior para elegir el mes: doce meses en cuadrícula y flechas para el año.
 * Los meses futuros no se pueden elegir.
 */
export function MonthPicker({ visible, value, hasData, onChange, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const today = currentYearMonth();
  const [year, setYear] = useState(value.year);
  const [shownFor, setShownFor] = useState(visible);

  // Al abrir, la hoja empieza en el año del mes elegido.
  if (visible !== shownFor) {
    setShownFor(visible);
    if (visible) setYear(value.year);
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar selector de mes"
        />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, paddingBottom: insets.bottom + space.xl },
          ]}
        >
          <View style={[styles.grabber, { backgroundColor: colors.hairline }]} />

          <View style={styles.yearRow}>
            <IconButton icon="chevron-left" label="Año anterior" onPress={() => setYear((y) => y - 1)} />
            <Text variant="heading" tabular accessibilityRole="header">
              {year}
            </Text>
            {year < today.year ? (
              <IconButton icon="chevron-right" label="Año siguiente" onPress={() => setYear((y) => y + 1)} />
            ) : (
              <View style={styles.iconSpacer} />
            )}
          </View>

          <View style={styles.grid}>
            {Array.from({ length: 12 }, (_, month) => {
              const ym = { year, month };
              const selected = sameYearMonth(ym, value);
              const future = isAfterYearMonth(ym, today);
              const marked = !future && hasData(ym);
              return (
                <View key={month} style={styles.cell}>
                  <Pressable
                    disabled={future}
                    onPress={() => {
                      onChange(ym);
                      onClose();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${monthLong(month)} de ${year}${marked ? ', con movimientos' : ''}`}
                    accessibilityState={{ selected, disabled: future }}
                    style={({ pressed }) => [
                      styles.month,
                      selected && { backgroundColor: colors.action },
                      !selected && pressed && { backgroundColor: colors.surfaceRaised },
                    ]}
                  >
                    <Text
                      variant="body"
                      weight={selected ? 'bold' : 'semibold'}
                      color={selected ? colors.onAction : future ? colors.hairline : colors.ink}
                    >
                      {monthShort(month)}
                    </Text>
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: marked ? (selected ? colors.onAction : colors.ink) : 'transparent' },
                      ]}
                    />
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: space.sm },
  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.md,
  },
  iconSpacer: { width: 40, height: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '25%', padding: space.xs },
  month: {
    minHeight: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
