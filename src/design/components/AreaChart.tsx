import { useState } from 'react';
import { type GestureResponderEvent, type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';

export type AreaPoint = { label: string; value: number };

type Props = {
  points: readonly AreaPoint[];
  color: string;
  height?: number;
  /** Cómo mostrar un valor (por ejemplo, en pesos o oculto). */
  formatValue: (v: number) => string;
  /** Etiquetas del eje horizontal: inicio, mitad y fin. */
  axisLabels?: [string, string, string];
  accessibilityLabel?: string;
};

const PAD_TOP = 12;
const PAD_BOTTOM = 6;

/**
 * Gráfica de área (evolución en el tiempo). Al tocar o arrastrar el dedo aparece una línea
 * vertical con el valor de ese punto; al soltar desaparece.
 */
export function AreaChart({ points, color, height = 180, formatValue, axisLabels, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  const values = points.map((p) => p.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 0);
  const span = max - min || 1;
  const x = (i: number) => (points.length < 2 ? width / 2 : (i / (points.length - 1)) * width);
  const y = (v: number) => PAD_TOP + (1 - (v - min) / span) * (height - PAD_TOP - PAD_BOTTOM);

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ');
  const area = points.length > 0 ? `${line} L ${x(points.length - 1).toFixed(1)} ${height} L ${x(0).toFixed(1)} ${height} Z` : '';
  const zeroY = y(0);

  const pick = (e: GestureResponderEvent) => {
    if (points.length === 0 || width === 0) return;
    const i = Math.round((Math.min(Math.max(e.nativeEvent.locationX, 0), width) / width) * (points.length - 1));
    setActive(i);
  };

  const shown = active !== null ? (points[active] ?? null) : null;
  const bubbleLeft = active !== null ? Math.min(Math.max(x(active) - 70, 0), Math.max(width - 140, 0)) : 0;

  return (
    <View accessible accessibilityLabel={accessibilityLabel}>
      <View
        style={{ height }}
        onLayout={(e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width))}
        onStartShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}
        onResponderRelease={() => setActive(null)}
        onResponderTerminate={() => setActive(null)}
      >
        {width > 0 && points.length > 0 ? (
          <Svg width={width} height={height} pointerEvents="none">
            <Defs>
              <LinearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={0.28} />
                <Stop offset="1" stopColor={color} stopOpacity={0.02} />
              </LinearGradient>
            </Defs>
            {min < 0 ? (
              <Line x1={0} x2={width} y1={zeroY} y2={zeroY} stroke={colors.hairline} strokeWidth={1} strokeDasharray="4 4" />
            ) : null}
            <Path d={area} fill="url(#area-fill)" />
            <Path d={line} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            {active !== null && points[active] ? (
              <>
                <Line x1={x(active)} x2={x(active)} y1={0} y2={height} stroke={colors.inkMuted} strokeWidth={1} />
                <Circle cx={x(active)} cy={y(points[active].value)} r={6} fill={colors.surface} stroke={color} strokeWidth={3} />
              </>
            ) : null}
          </Svg>
        ) : null}
        {shown ? (
          <View
            style={[styles.bubble, { left: bubbleLeft, backgroundColor: colors.ink }]}
            pointerEvents="none"
            accessibilityLiveRegion="polite"
          >
            <Text variant="caption" tone="onInk">
              {shown.label}
            </Text>
            <Text variant="label" weight="bold" tone="onInk" tabular>
              {formatValue(shown.value)}
            </Text>
          </View>
        ) : null}
      </View>
      {axisLabels ? (
        <View style={styles.axis}>
          {axisLabels.map((l, i) => (
            <Text key={i} variant="caption" tone="muted" align={i === 0 ? 'left' : i === 1 ? 'center' : 'right'} style={styles.flex}>
              {l}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bubble: { position: 'absolute', top: 0, width: 140, borderRadius: radius.md, paddingHorizontal: space.sm, paddingVertical: space.xs },
  axis: { flexDirection: 'row', marginTop: space.xs },
});
