import { type ReactNode, useEffect, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { GestureDetector, useCompetingGestures, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDecay,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { arcPath, donutArcs, sliceAt } from '@/domain/donut';

export type DonutSlice = { key: string; share: number; color: string; label: string };

type Props = {
  slices: readonly DonutSlice[];
  /** Porción resaltada, o null. */
  selected: number | null;
  onSelect: (index: number | null) => void;
  /** Lo que se muestra en el agujero cuando hay una porción elegida. */
  children?: ReactNode;
  accessibilityLabel?: string;
};

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Cuánto sobresale la porción elegida. */
const SHIFT = 9;
/** Largo del primer tramo de la línea guía (hacia afuera) y del segundo (horizontal). */
const ELBOW = 16;
const RUN = 14;
/** Separación mínima entre etiquetas del mismo lado. */
const LABEL_GAP = 18;
const LABEL_W = 104;
/** Partes mínimas para mostrar el nombre afuera y el % adentro. */
const MIN_NAME_SHARE = 0.015;
const MIN_PERCENT_SHARE = 0.06;

type LabelSpot = { sx: number; sy: number; ex: number; ey: number; tx: number; right: boolean; px: number; py: number };

/** Posición de cada etiqueta según el giro; las de un mismo lado se separan para no encimarse. */
function layoutLabels(
  rotation: number,
  mids: readonly number[],
  named: readonly boolean[],
  selected: number,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  height: number,
): (LabelSpot | null)[] {
  'worklet';
  const spots: (LabelSpot | null)[] = mids.map(() => null);
  const sides: { i: number; y: number }[][] = [[], []];
  for (let i = 0; i < mids.length; i++) {
    const a = ((mids[i] + rotation) * Math.PI) / 180;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const r0 = outer + (i === selected ? SHIFT : 0) + 1;
    const right = cos >= 0;
    const mid = (inner + outer) / 2;
    spots[i] = {
      sx: cx + r0 * cos,
      sy: cy + r0 * sin,
      ex: cx + (outer + ELBOW) * cos,
      ey: cy + (outer + ELBOW) * sin,
      tx: 0,
      right,
      px: cx + mid * cos,
      py: cy + mid * sin,
    };
    if (named[i]) sides[right ? 0 : 1].push({ i, y: cy + (outer + ELBOW) * sin });
  }
  for (const side of sides) {
    side.sort((p, q) => p.y - q.y);
    for (let k = 1; k < side.length; k++) side[k].y = Math.max(side[k].y, side[k - 1].y + LABEL_GAP);
    const bottom = height - LABEL_GAP / 2;
    if (side.length > 0) side[side.length - 1].y = Math.min(side[side.length - 1].y, bottom);
    for (let k = side.length - 2; k >= 0; k--) side[k].y = Math.min(side[k].y, side[k + 1].y - LABEL_GAP);
    for (const p of side) {
      const s = spots[p.i];
      if (!s) continue;
      s.ey = Math.max(LABEL_GAP / 2, p.y);
      s.tx = s.ex + (s.right ? RUN : -RUN);
    }
  }
  return spots;
}

/** Diferencia más corta entre dos ángulos, en grados. */
function shortestTurn(from: number, to: number): number {
  'worklet';
  let d = (to - from) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

/**
 * Dona al estilo de Budge: porciones vivas, nombre afuera con línea guía y % adentro.
 * Arrastrar de lado gira el anillo (con inercia); tocar una porción la hace sobresalir.
 * El giro corre en el hilo de la interfaz, así que va fluido.
 */
export function DonutChart({ slices, selected, onSelect, children, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const outer = Math.max(40, Math.min(96, width / 2 - LABEL_W - RUN - ELBOW + 8));
  const inner = outer * 0.56;
  const height = Math.round(outer * 2 + 2 * (ELBOW + LABEL_GAP) + 8);
  const cx = width / 2;
  const cy = height / 2;
  const box = (outer + SHIFT) * 2;

  const shares = slices.map((s) => s.share);
  const arcs = donutArcs(shares);
  const mids = arcs.map((a) => (a.start + a.end) / 2);
  const named = slices.map((s) => s.share >= MIN_NAME_SHARE);

  const rotation = useSharedValue(0);
  const reveal = useSharedValue(0);
  const lastAngle = useSharedValue(0);
  const selectedSV = useSharedValue(selected ?? -1);

  useEffect(() => {
    selectedSV.set(selected ?? -1);
  }, [selected, selectedSV]);

  // Al cambiar los datos, la dona se dibuja con un barrido y un pequeño giro.
  const dataKey = slices.map((s) => `${s.key}:${s.share.toFixed(4)}`).join('|');
  useEffect(() => {
    cancelAnimation(rotation);
    rotation.set(-70);
    reveal.set(0);
    rotation.set(withTiming(0, { duration: 900, easing: Easing.out(Easing.cubic) }));
    reveal.set(withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [dataKey, rotation, reveal]);

  const layout = useDerivedValue(() =>
    layoutLabels(rotation.get(), mids, named, selectedSV.get(), cx, cy, outer, inner, height),
  );

  const handleTap = (x: number, y: number) => {
    const i = sliceAt(shares, x, y, cx, inner * 0.9, outer + SHIFT + 4, rotation.get());
    if (i !== null) onSelect(i === selected ? null : i);
    else if (Math.hypot(x - cx, y - cy) < inner) onSelect(null);
  };

  const pan = usePanGesture({
    // Arrastre de lado: gira. Arrastre vertical: la pantalla se desplaza (como en Budge).
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    onBegin: () => {
      'worklet';
      cancelAnimation(rotation);
    },
    onActivate: (e) => {
      'worklet';
      lastAngle.set((Math.atan2(e.y - cy, e.x - cx) * 180) / Math.PI);
    },
    onUpdate: (e) => {
      'worklet';
      const a = (Math.atan2(e.y - cy, e.x - cx) * 180) / Math.PI;
      if (Math.hypot(e.x - cx, e.y - cy) > inner * 0.4) rotation.set(rotation.get() + shortestTurn(lastAngle.get(), a));
      lastAngle.set(a);
    },
    onDeactivate: (e) => {
      'worklet';
      const dx = e.x - cx;
      const dy = e.y - cy;
      const r2 = Math.max(dx * dx + dy * dy, 400);
      const omega = (((dx * e.velocityY - dy * e.velocityX) / r2) * 180) / Math.PI; // grados por segundo
      rotation.set(withDecay({ velocity: omega, deceleration: 0.996 }));
    },
  });
  const tap = useTapGesture({
    maxDistance: 10,
    onActivate: (e) => {
      'worklet';
      scheduleOnRN(handleTap, e.x, e.y);
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get()}deg` }] }));
  const revealProps = useAnimatedProps(() => {
    const p = Math.min(reveal.get(), 0.9999);
    const c = box / 2;
    const end = -90 + 360 * p;
    const rad = (d: number) => (d * Math.PI) / 180;
    const r = c * 1.5;
    return {
      d:
        reveal.get() >= 1
          ? `M 0 0 H ${box} V ${box} H 0 Z`
          : `M ${c} ${c} L ${c} ${c - r} A ${r} ${r} 0 ${p > 0.5 ? 1 : 0} 1 ${c + r * Math.cos(rad(end))} ${c + r * Math.sin(rad(end))} Z`,
    };
  });
  const labelsStyle = useAnimatedStyle(() => ({ opacity: reveal.get() < 0.7 ? 0 : (reveal.get() - 0.7) / 0.3 }));

  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));
  const c = box / 2;

  return (
    <View onLayout={onLayout} style={{ height }} accessible accessibilityLabel={accessibilityLabel}>
      {width > 0 && slices.length > 0 ? (
        <GestureDetector gesture={gesture}>
          <View style={StyleSheet.absoluteFill}>
            {/* Anillo: gira entero con transform (barato y fluido). */}
            <Animated.View
              style={[styles.abs, { left: cx - c, top: cy - c, width: box, height: box }, ringStyle]}
              pointerEvents="none"
            >
              <Svg width={box} height={box}>
                <Defs>
                  <ClipPath id="donut-reveal">
                    <AnimatedPath animatedProps={revealProps} />
                  </ClipPath>
                </Defs>
                <G clipPath="url(#donut-reveal)">
                  {slices.map((s, i) => (
                    <Path
                      key={s.key}
                      d={arcPath(c, inner, i === selected ? outer + SHIFT : outer, arcs[i])}
                      fill={s.color}
                      stroke={colors.ground}
                      strokeWidth={slices.length > 1 ? 1.5 : 0}
                    />
                  ))}
                  {/* Banda clara junto al agujero, como en Budge. */}
                  <Circle cx={c} cy={c} r={inner + (outer - inner) * 0.2} fill={colors.ground} opacity={0.4} />
                </G>
              </Svg>
            </Animated.View>

            {/* Líneas guía, nombres y porcentajes: siguen el giro pero quedan derechos. */}
            <Animated.View style={[StyleSheet.absoluteFill, labelsStyle]} pointerEvents="none">
              <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
                {slices.map((s, i) => (named[i] ? <LeaderLine key={s.key} index={i} layout={layout} color={s.color} /> : null))}
              </Svg>
              {slices.map((s, i) =>
                named[i] ? <NameLabel key={s.key} index={i} layout={layout} text={s.label} /> : null,
              )}
              {slices.map((s, i) =>
                s.share >= MIN_PERCENT_SHARE ? (
                  <PercentLabel key={s.key} index={i} layout={layout} text={`${(s.share * 100).toFixed(1)} %`} />
                ) : null,
              )}
            </Animated.View>

            <View
              style={[styles.abs, styles.hole, { left: cx - inner, top: cy - inner, width: inner * 2, height: inner * 2 }]}
              pointerEvents="none"
            >
              {children}
            </View>
          </View>
        </GestureDetector>
      ) : null}
    </View>
  );
}

function LeaderLine({ index, layout, color }: { index: number; layout: SharedValue<(LabelSpot | null)[]>; color: string }) {
  const props = useAnimatedProps(() => {
    const s = layout.get()[index];
    return { d: s ? `M ${s.sx} ${s.sy} L ${s.ex} ${s.ey} L ${s.tx} ${s.ey}` : 'M 0 0' };
  });
  return <AnimatedPath animatedProps={props} stroke={color} strokeWidth={1.2} fill="none" />;
}

function NameLabel({ index, layout, text }: { index: number; layout: SharedValue<(LabelSpot | null)[]>; text: string }) {
  const box = useAnimatedStyle(() => {
    const s = layout.get()[index];
    if (!s) return { opacity: 0 };
    return {
      opacity: 1,
      transform: [{ translateX: s.right ? s.tx + 4 : s.tx - 4 - LABEL_W }, { translateY: s.ey - LABEL_GAP / 2 }],
    };
  });
  const leftAligned = useAnimatedStyle(() => ({ opacity: layout.get()[index]?.right ? 1 : 0 }));
  const rightAligned = useAnimatedStyle(() => ({ opacity: layout.get()[index]?.right ? 0 : 1 }));
  return (
    <Animated.View style={[styles.abs, styles.name, box]}>
      <Animated.View style={[StyleSheet.absoluteFill, leftAligned]}>
        <Text variant="caption" numberOfLines={1} style={styles.nameText}>
          {text}
        </Text>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, rightAligned]}>
        <Text variant="caption" numberOfLines={1} align="right" style={styles.nameText}>
          {text}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

function PercentLabel({ index, layout, text }: { index: number; layout: SharedValue<(LabelSpot | null)[]>; text: string }) {
  const box = useAnimatedStyle(() => {
    const s = layout.get()[index];
    return s ? { transform: [{ translateX: s.px - 24 }, { translateY: s.py - 7 }] } : { opacity: 0 };
  });
  return (
    <Animated.View style={[styles.abs, styles.percent, box]}>
      <Text variant="caption" tone="onInk" align="center" tabular style={styles.percentText}>
        {text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  abs: { position: 'absolute', left: 0, top: 0 },
  hole: { alignItems: 'center', justifyContent: 'center', padding: 6 },
  name: { width: LABEL_W, height: LABEL_GAP },
  nameText: { fontSize: 13, lineHeight: LABEL_GAP },
  percent: { width: 48, height: 14 },
  percentText: { fontSize: 9.5, lineHeight: 14 },
});
