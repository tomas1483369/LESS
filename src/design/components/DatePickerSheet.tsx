import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { monthLong } from '@/domain/dates';

import { useTheme } from '../theme';
import { radius, space } from '../tokens';
import { IconButton } from './Buttons';
import { Text } from './Text';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

type Props = {
  visible: boolean;
  value: Date;
  onChange: (d: Date) => void;
  onClose: () => void;
};

/** Calendario de un mes en una hoja inferior. La semana empieza el lunes. */
export function DatePickerSheet({ visible, value, onChange, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const today = new Date();
  const [view, setView] = useState({ year: value.getFullYear(), month: value.getMonth() });
  const [shownFor, setShownFor] = useState(visible);

  // Al abrir, el calendario muestra el mes de la fecha elegida.
  if (visible !== shownFor) {
    setShownFor(visible);
    if (visible) setView({ year: value.getFullYear(), month: value.getMonth() });
  }

  const first = new Date(view.year, view.month, 1);
  const offset = (first.getDay() + 6) % 7; // lunes = 0
  const days = new Date(view.year, view.month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const shift = (delta: number) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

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
          accessibilityLabel="Cerrar calendario"
        />
        <View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + space.lg }]}>
          <View style={[styles.grabber, { backgroundColor: colors.hairline }]} />
          <View style={styles.head}>
            <IconButton icon="chevron-left" label="Mes anterior" onPress={() => shift(-1)} />
            <Text variant="heading" accessibilityRole="header">
              {monthLong(view.month).replace(/^./, (c) => c.toUpperCase())} {view.year}
            </Text>
            <IconButton icon="chevron-right" label="Mes siguiente" onPress={() => shift(1)} />
          </View>
          <View style={styles.week}>
            {WEEKDAYS.map((w, i) => (
              <Text key={i} variant="caption" tone="muted" align="center" style={styles.cellText}>
                {w}
              </Text>
            ))}
          </View>
          <View style={styles.grid}>
            {cells.map((day, i) => {
              if (day === null) return <View key={i} style={styles.cell} />;
              const date = new Date(view.year, view.month, day);
              const selected = sameDay(date, value);
              const isToday = sameDay(date, today);
              return (
                <View key={i} style={styles.cell}>
                  <Pressable
                    onPress={() => {
                      onChange(date);
                      onClose();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`${day} de ${monthLong(view.month)}${isToday ? ', hoy' : ''}`}
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.day,
                      selected && { backgroundColor: colors.action },
                      !selected && isToday && { borderWidth: 1.5, borderColor: colors.ink },
                      !selected && pressed && { backgroundColor: colors.surfaceRaised },
                    ]}
                  >
                    <Text
                      variant="body"
                      weight={selected || isToday ? 'bold' : 'medium'}
                      color={selected ? colors.onAction : colors.ink}
                      tabular
                    >
                      {day}
                    </Text>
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
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sm },
  week: { flexDirection: 'row', marginBottom: space.xs },
  cellText: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 3 },
  day: { flex: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
