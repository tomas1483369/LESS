import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';

import { currentYearMonth, monthLong, sameYearMonth, shiftMonth, type YearMonth } from '@/domain/dates';

import { hapticTap } from '../haptics';
import { useTheme } from '../theme';
import { fontFamily, radius } from '../tokens';

/** Meses a la vista: cuatro y medio, para que los de las puntas se vean cortados por el borde. */
const VISIBLE = 4.6;
const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

type Props = {
  value: YearMonth;
  onChange: (ym: YearMonth) => void;
  /** El mes más antiguo con datos (la franja llega al menos un año atrás). */
  from?: YearMonth;
  /** El mes más lejano con datos (la franja llega al menos un año adelante). */
  to?: YearMonth;
  /** Margen lateral de la pantalla que la franja «se come» para llegar al borde. */
  bleed?: number;
};

/**
 * Franja de meses (decisión 0029), como en Budge: llega al borde de la pantalla, todos del mismo tamaño
 * («NOV 26 · DIC 26 · ENE 27»); el del centro es el elegido, sobre una pastilla, y los demás en gris.
 * Se desliza con el dedo o se toca un mes. Va de un año atrás a un año adelante (o más, si hay datos).
 */
export function MonthStrip({ value, onChange, from, to, bleed = 0 }: Props) {
  const { colors } = useTheme();
  const today = currentYearMonth();
  const yearAgo = shiftMonth(today, -12);
  const yearAhead = shiftMonth(today, 12);
  const key = (ym: YearMonth) => ym.year * 12 + ym.month;
  const first = from && key(from) < key(yearAgo) ? from : yearAgo;
  const last = to && key(to) > key(yearAhead) ? to : yearAhead;
  const count = key(last) - key(first) + 1;
  const months = Array.from({ length: count }, (_, i) => shiftMonth(first, i));
  const indexOf = (ym: YearMonth) => key(ym) - key(first);

  const list = useRef<Animated.FlatList<YearMonth>>(null);
  const [width, setWidth] = useState(0);
  const item = width / VISIBLE;
  const side = (width - item) / 2;
  const target = indexOf(value);
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.set(e.contentOffset.x);
  });

  // Si el mes cambia desde fuera (p. ej. al registrar un gasto se vuelve a hoy), la franja lo sigue.
  useEffect(() => {
    if (item > 0) list.current?.scrollToOffset({ offset: target * item, animated: true });
  }, [target, item]);

  const choose = (i: number) => {
    const ym = months[Math.max(0, Math.min(count - 1, i))];
    if (!sameYearMonth(ym, value)) {
      hapticTap();
      onChange(ym);
    }
  };

  return (
    <View
      style={[styles.wrap, { marginHorizontal: -bleed }]}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="adjustable"
      accessibilityLabel={`Mes: ${monthLong(value.month)} de ${value.year}`}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => choose(target + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
    >
      {item > 0 ? (
        <>
          <View
            pointerEvents="none"
            style={[styles.pill, { left: side + 6, width: item - 12, backgroundColor: colors.surface, borderColor: colors.hairline }]}
          />
          <Animated.FlatList
            ref={list}
            horizontal
            data={months}
            keyExtractor={(m) => `${m.year}-${m.month}`}
            getItemLayout={(_, index) => ({ length: item, offset: item * index, index })}
            initialScrollIndex={target}
            onLayout={() => scrollX.set(target * item)}
            showsHorizontalScrollIndicator={false}
            snapToInterval={item}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: side }}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onMomentumScrollEnd={(e) => choose(Math.round(e.nativeEvent.contentOffset.x / item))}
            renderItem={({ item: ym, index }) => (
              <MonthItem
                label={`${MONTHS[ym.month]} ${String(ym.year % 100).padStart(2, '0')}`}
                index={index}
                width={item}
                scrollX={scrollX}
                onPress={() => {
                  list.current?.scrollToOffset({ offset: index * item, animated: true });
                  choose(index);
                }}
              />
            )}
          />
        </>
      ) : null}
    </View>
  );
}

function MonthItem({
  label,
  index,
  width,
  scrollX,
  onPress,
}: {
  label: string;
  index: number;
  width: number;
  scrollX: SharedValue<number>;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  // El del centro se ve en tinta plena; los demás, en gris. Mismo tamaño para todos.
  const look = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(scrollX.get() / width - index), [0, 1], [1, 0.45], 'clamp'),
  }));
  return (
    <Pressable onPress={onPress} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.item, { width }]}>
      {/* Tamaño fijo (sin crecer con la letra grande del sistema) para que quepan cinco meses con aire. */}
      <Animated.Text numberOfLines={1} maxFontSizeMultiplier={1} style={[styles.label, { color: colors.ink }, look]}>
        {label}
      </Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 48, justifyContent: 'center' },
  pill: { position: 'absolute', top: 6, bottom: 6, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
  item: { height: 48, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fontFamily.semibold, fontSize: 13, letterSpacing: 0.2, fontVariant: ['tabular-nums'] },
});
