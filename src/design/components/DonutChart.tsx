import { type ReactNode, useEffect, useRef, useState } from 'react';
import { type GestureResponderEvent, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/design/theme';
import { angleAt, angleDelta, arcPath, donutArcs, sliceAt } from '@/domain/donut';

export type DonutSlice = { key: string; share: number; color: string };

type Props = {
  slices: readonly DonutSlice[];
  /** Porción resaltada, o null. */
  selected: number | null;
  onSelect: (index: number | null) => void;
  /** Lo que se muestra en el agujero (por ejemplo, nombre, monto y % de la porción elegida). */
  children?: ReactNode;
  size?: number;
  accessibilityLabel?: string;
};

const GAP_DEG = 1.2;
/** Movimiento (en px) a partir del cual el toque se vuelve un giro. */
const TAP_SLOP = 8;
/** Frenado de la inercia por cuadro (60 fps). */
const FRICTION = 0.94;

/**
 * Gráfica de dona: arrastrar gira el anillo (con inercia al soltar); tocar una porción la hace
 * crecer hacia afuera y la elige; tocar el centro o la misma porción quita la selección.
 */
export function DonutChart({ slices, selected, onSelect, children, size = 240, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const center = size / 2;
  const outer = center - 12;
  const inner = outer * 0.62;
  const shares = slices.map((s) => s.share);

  const [rotation, setRotation] = useState(0);
  const rot = useRef(0);
  const drag = useRef({ x: 0, y: 0, angle: 0, time: 0, velocity: 0, moved: false });
  const frame = useRef<number | null>(null);

  const stopInertia = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  };
  useEffect(() => stopInertia, []);

  const applyRotation = (r: number) => {
    rot.current = r % 360;
    setRotation(rot.current);
  };

  const onGrant = (e: GestureResponderEvent) => {
    stopInertia();
    const { locationX: x, locationY: y } = e.nativeEvent;
    drag.current = { x, y, angle: angleAt(x, y, center), time: e.nativeEvent.timestamp, velocity: 0, moved: false };
  };

  const onMove = (e: GestureResponderEvent) => {
    const { locationX: x, locationY: y, timestamp } = e.nativeEvent;
    const d = drag.current;
    if (!d.moved && Math.hypot(x - d.x, y - d.y) < TAP_SLOP) return;
    d.moved = true;
    // Cerca del centro el ángulo salta mucho; ahí no se gira.
    if (Math.hypot(x - center, y - center) < inner * 0.35) return;
    const a = angleAt(x, y, center);
    const delta = angleDelta(d.angle, a);
    const dt = Math.max(1, timestamp - d.time);
    d.velocity = delta / dt; // grados por ms
    d.angle = a;
    d.time = timestamp;
    applyRotation(rot.current + delta);
  };

  const onRelease = (e: GestureResponderEvent) => {
    const d = drag.current;
    if (!d.moved) {
      const { locationX: x, locationY: y } = e.nativeEvent;
      const i = sliceAt(shares, x, y, center, inner * 0.9, center, rot.current);
      if (i !== null) onSelect(i === selected ? null : i);
      else if (Math.hypot(x - center, y - center) < inner) onSelect(null);
      return;
    }
    // Inercia: sigue girando y frena poco a poco.
    let v = d.velocity * 16;
    if (Math.abs(v) < 0.5) return;
    const step = () => {
      v *= FRICTION;
      if (Math.abs(v) < 0.1) {
        frame.current = null;
        return;
      }
      applyRotation(rot.current + v);
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  const arcs = donutArcs(shares, rotation);

  return (
    <View
      style={[styles.box, { width: size, height: size }]}
      accessibilityLabel={accessibilityLabel}
      // Solo se apropia del toque si empieza sobre la dona; fuera de ella la pantalla se desplaza normal.
      onStartShouldSetResponder={(e) => Math.hypot(e.nativeEvent.locationX - center, e.nativeEvent.locationY - center) <= center}
      onResponderTerminationRequest={() => false}
      onResponderGrant={onGrant}
      onResponderMove={onMove}
      onResponderRelease={onRelease}
    >
      <Svg width={size} height={size} pointerEvents="none">
        {slices.length === 0 ? (
          <Path d={arcPath(center, inner, outer, { start: -90, end: 270 })} fill={colors.hairline} />
        ) : (
          slices.map((s, i) => {
            const arc = arcs[i];
            const gap = slices.length > 1 ? Math.min(GAP_DEG, (arc.end - arc.start) / 3) : 0;
            const isSel = i === selected;
            return (
              <Path
                key={s.key}
                d={arcPath(center, inner, isSel ? outer + 10 : outer, {
                  start: arc.start + gap / 2,
                  end: arc.end - gap / 2,
                })}
                fill={s.color}
                opacity={selected === null || isSel ? 1 : 0.55}
              />
            );
          })
        )}
      </Svg>
      <View style={[styles.hole, { width: inner * 1.7, height: inner * 1.7 }]} pointerEvents="none">
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  hole: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
