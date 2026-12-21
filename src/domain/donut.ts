// Geometría de la gráfica de dona. No depende de React Native.

export type Arc = { start: number; end: number };

/** Ángulos (en grados, 0° a la derecha, sentido horario) de cada porción, empezando arriba (−90°) más el giro. */
export function donutArcs(shares: readonly number[], rotation = 0): Arc[] {
  'worklet';
  let start = -90 + rotation;
  return shares.map((share) => {
    const arc = { start, end: start + share * 360 };
    start = arc.end;
    return arc;
  });
}

/**
 * Índice de la porción bajo el punto (x, y), o null si cae en el agujero o fuera del anillo.
 * (`cx`, `cy`) es el centro: la gráfica no tiene por qué ser cuadrada. `inner` y `outer` son los radios del anillo.
 */
export function sliceAt(
  shares: readonly number[],
  x: number,
  y: number,
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  rotation = 0,
): number | null {
  'worklet';
  const distance = Math.hypot(x - cx, y - cy);
  if (distance < inner || distance > outer) return null;
  // Se deshace el giro y se lleva el ángulo a [−90, 270), donde viven las porciones sin girar.
  // (Cálculo directo, sin llamar a otras funciones del archivo: también corre como worklet.)
  const raw = (Math.atan2(y - cy, x - cx) * 180) / Math.PI;
  const angle = ((((raw - rotation + 90) % 360) + 360) % 360) - 90;
  const arcs = donutArcs(shares);
  const i = arcs.findIndex((a) => angle >= a.start && angle < a.end);
  return i === -1 ? (arcs.length > 0 ? arcs.length - 1 : null) : i;
}

/** Trazo SVG de una porción del anillo entre dos ángulos. */
export function arcPath(center: number, inner: number, outer: number, arc: Arc): string {
  const sweep = Math.min(arc.end - arc.start, 359.999);
  const rad = (d: number) => (d * Math.PI) / 180;
  const p = (r: number, d: number) => `${(center + r * Math.cos(rad(d))).toFixed(3)} ${(center + r * Math.sin(rad(d))).toFixed(3)}`;
  const end = arc.start + sweep;
  const large = sweep > 180 ? 1 : 0;
  return [
    `M ${p(outer, arc.start)}`,
    `A ${outer} ${outer} 0 ${large} 1 ${p(outer, end)}`,
    `L ${p(inner, end)}`,
    `A ${inner} ${inner} 0 ${large} 0 ${p(inner, arc.start)}`,
    'Z',
  ].join(' ');
}

/** Ángulo en grados (−180, 180] del punto (x, y) visto desde el centro; 0° a la derecha, sentido horario. */
export function angleAt(x: number, y: number, center: number): number {
  'worklet';
  return (Math.atan2(y - center, x - center) * 180) / Math.PI;
}

/** Diferencia más corta entre dos ángulos, en (−180, 180]. */
export function angleDelta(from: number, to: number): number {
  'worklet';
  let d = (to - from) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}
