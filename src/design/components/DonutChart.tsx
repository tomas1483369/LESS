import { type ReactNode } from 'react';
import { type GestureResponderEvent, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/design/theme';
import { arcPath, donutArcs, sliceAt } from '@/domain/donut';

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

/**
 * Gráfica de dona interactiva: al tocar o deslizar el dedo sobre el anillo se elige la porción que
 * está debajo, que crece un poco; las demás se atenúan. Tocar el centro quita la selección.
 */
export function DonutChart({ slices, selected, onSelect, children, size = 240, accessibilityLabel }: Props) {
  const { colors } = useTheme();
  const center = size / 2;
  const outer = center - 8;
  const inner = outer * 0.62;
  const shares = slices.map((s) => s.share);
  const arcs = donutArcs(shares);

  const pick = (e: GestureResponderEvent, clearOnHole: boolean) => {
    const { locationX, locationY } = e.nativeEvent;
    const i = sliceAt(shares, locationX, locationY, center, inner * 0.9, center);
    if (i !== null) {
      if (i !== selected) onSelect(i);
    } else if (clearOnHole && Math.hypot(locationX - center, locationY - center) < inner) {
      onSelect(null);
    }
  };

  return (
    <View
      style={[styles.box, { width: size, height: size }]}
      accessibilityLabel={accessibilityLabel}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      // Mientras el dedo está sobre la dona, el desplazamiento de la pantalla no se lo quita.
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => pick(e, true)}
      onResponderMove={(e) => pick(e, false)}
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
                d={arcPath(center, isSel ? inner - 2 : inner, isSel ? outer + 6 : outer, {
                  start: arc.start + gap / 2,
                  end: arc.end - gap / 2,
                })}
                fill={s.color}
                opacity={selected === null || isSel ? 1 : 0.35}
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
