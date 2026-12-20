import { memo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

type GuillocheProps = {
  /** Centro de los anillos, en dp desde la esquina superior izquierda del contenedor. */
  cx: number;
  cy: number;
  rings?: number;
  /** Separación entre anillos. */
  step?: number;
  color: string;
  style?: ViewStyle;
};

/**
 * Anillos concéntricos finos, como el fondo de seguridad de un billete.
 * Es el único ornamento de LESS: va en el campo del saldo y en las tarjetas de cuenta.
 * El contenedor debe recortar (`overflow: 'hidden'`).
 */
export const Guilloche = memo(function Guilloche({
  cx,
  cy,
  rings = 16,
  step = 9,
  color,
  style,
}: GuillocheProps) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      {Array.from({ length: rings }, (_, i) => {
        const r = step * (i + 1);
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: cx - r,
              top: cy - r,
              width: r * 2,
              height: r * 2,
              borderRadius: r,
              borderWidth: StyleSheet.hairlineWidth * 2,
              borderColor: color,
            }}
          />
        );
      })}
    </View>
  );
});
