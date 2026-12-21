// Geometría de la gráfica de dona. No depende de React Native.

export type Arc = { start: number; end: number };

/** Ángulos (en grados, 0° a la derecha, sentido horario) de cada porción, empezando arriba (−90°). */
export function donutArcs(shares: readonly number[]): Arc[] {
  let start = -90;
  return shares.map((share) => {
    const arc = { start, end: start + share * 360 };
    start = arc.end;
    return arc;
  });
}

/**
 * Índice de la porción bajo el punto (x, y), o null si cae en el agujero o fuera del anillo.
 * `center` es el centro (la gráfica es cuadrada); `inner` y `outer` son los radios del anillo.
 */
export function sliceAt(shares: readonly number[], x: number, y: number, center: number, inner: number, outer: number): number | null {
  const dx = x - center;
  const dy = y - center;
  const distance = Math.hypot(dx, dy);
  if (distance < inner || distance > outer) return null;
  let angle = (Math.atan2(dy, dx) * 180) / Math.PI; // (−180, 180]
  if (angle < -90) angle += 360; // ahora en [−90, 270)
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
