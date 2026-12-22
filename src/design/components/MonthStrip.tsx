import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { currentYearMonth, monthLong, monthShort, sameYearMonth, shiftMonth, type YearMonth } from '@/domain/dates';

import { hapticTap } from '../haptics';
import { useTheme } from '../theme';
import { space } from '../tokens';
import { Text } from './Text';

const ITEM = 96;

type Props = {
  value: YearMonth;
  onChange: (ym: YearMonth) => void;
  /** Meses con movimientos: llevan un punto debajo. */
  hasData: (ym: YearMonth) => boolean;
  /** El mes más antiguo con datos (la franja llega al menos un año atrás). */
  from?: YearMonth;
  /** El mes más lejano con datos (la franja llega al menos un año adelante). */
  to?: YearMonth;
};

/**
 * Franja de meses que se desliza de lado: el del centro es el elegido y los demás se ven más pequeños
 * y tenues, cada uno con su año al lado («Dic 26»). Va de un año atrás a un año adelante (o más, si hay datos). Tocar un mes también lo elige.
 */
export function MonthStrip({ value, onChange, hasData, from, to }: Props) {
  const today = currentYearMonth();
  const yearAgo = shiftMonth(today, -12);
  const first = from && from.year * 12 + from.month < yearAgo.year * 12 + yearAgo.month ? from : yearAgo;
  const yearAhead = shiftMonth(today, 12);
  const last = to && to.year * 12 + to.month > yearAhead.year * 12 + yearAhead.month ? to : yearAhead;
  const count = last.year * 12 + last.month - (first.year * 12 + first.month) + 1;
  const months = Array.from({ length: count }, (_, i) => shiftMonth(first, i));
  const indexOf = (ym: YearMonth) => ym.year * 12 + ym.month - (first.year * 12 + first.month);

  const list = useRef<Animated.FlatList<YearMonth>>(null);
  const [width, setWidth] = useState(0);
  const scrollX = useSharedValue(indexOf(value) * ITEM);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.set(e.contentOffset.x);
  });

  // Si el mes cambia desde fuera (p. ej. al registrar un gasto se vuelve a hoy), la franja lo sigue.
  const target = indexOf(value);
  useEffect(() => {
    if (width > 0) list.current?.scrollToOffset({ offset: target * ITEM, animated: true });
  }, [target, width]);

  const settle = (x: number) => {
    const i = Math.max(0, Math.min(count - 1, Math.round(x / ITEM)));
    const ym = months[i];
    if (!sameYearMonth(ym, value)) {
      hapticTap();
      onChange(ym);
    }
  };

  const side = Math.max(0, (width - ITEM) / 2);
  return (
    <View
      style={styles.wrap}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="adjustable"
      accessibilityLabel={`Mes: ${monthLong(value.month)} de ${value.year}`}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        const next = shiftMonth(value, e.nativeEvent.actionName === 'increment' ? 1 : -1);
        if (indexOf(next) >= 0 && indexOf(next) < count) onChange(next);
      }}
    >
      {width > 0 ? (
        <Animated.FlatList
          ref={list}
          horizontal
          data={months}
          keyExtractor={(m) => `${m.year}-${m.month}`}
          getItemLayout={(_, index) => ({ length: ITEM, offset: ITEM * index, index })}
          initialScrollIndex={target}
          showsHorizontalScrollIndicator={false}
          snapToInterval={ITEM}
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: side }}
          onScroll={onScroll}
          scrollEventThrottle={16}
          onMomentumScrollEnd={(e) => settle(e.nativeEvent.contentOffset.x)}
          renderItem={({ item, index }) => (
            <MonthItem
              ym={item}
              index={index}
              scrollX={scrollX}
              dot={hasData(item)}
              onPress={() => {
                list.current?.scrollToOffset({ offset: index * ITEM, animated: true });
                if (!sameYearMonth(item, value)) {
                  hapticTap();
                  onChange(item);
                }
              }}
            />
          )}
        />
      ) : null}
    </View>
  );
}

function MonthItem({
  ym,
  index,
  scrollX,
  dot,
  onPress,
}: {
  ym: YearMonth;
  index: number;
  scrollX: SharedValue<number>;
  dot: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const look = useAnimatedStyle(() => {
    const d = Math.abs(scrollX.get() / ITEM - index);
    return {
      opacity: interpolate(d, [0, 1, 2.5], [1, 0.5, 0.22], 'clamp'),
      transform: [{ scale: interpolate(d, [0, 1, 2], [1, 0.78, 0.7], 'clamp') }],
    };
  });
  return (
    <Pressable onPress={onPress} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.item}>
      <Animated.View style={[styles.itemInner, look]}>
        {/* «Dic 26»: todos los meses al mismo nivel, con el año en dos cifras al lado. */}
        <Text variant="title" style={styles.label}>
          {monthShort(ym.month)}
        </Text>
        <Text variant="label" tone="muted" style={styles.year}>
          {String(ym.year % 100).padStart(2, '0')}
        </Text>
      </Animated.View>
      <View style={[styles.dot, { backgroundColor: dot ? colors.inkMuted : 'transparent' }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 76, justifyContent: 'center' },
  item: { width: ITEM, alignItems: 'center', justifyContent: 'center', gap: space.xs },
  itemInner: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  label: { textTransform: 'capitalize' },
  year: { fontVariant: ['tabular-nums'] },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
