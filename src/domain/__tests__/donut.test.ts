import { describe, expect, it } from '@jest/globals';

import { donutArcs, sliceAt } from '../donut';

describe('donutArcs', () => {
  it('reparte 360° según las partes, empezando arriba (−90°)', () => {
    const arcs = donutArcs([0.5, 0.25, 0.25]);
    expect(arcs).toEqual([
      { start: -90, end: 90 },
      { start: 90, end: 180 },
      { start: 180, end: 270 },
    ]);
  });
});

describe('sliceAt (qué porción hay bajo el dedo)', () => {
  const shares = [0.5, 0.25, 0.25];
  const c = 100;

  it('encuentra la porción por el ángulo desde el centro', () => {
    expect(sliceAt(shares, c + 50, c, c, 30, 100)).toBe(0); // derecha (0°) → primera mitad
    expect(sliceAt(shares, c - 10, c + 60, c, 30, 100)).toBe(1); // abajo, un poco a la izquierda (~99°)
    expect(sliceAt(shares, c - 60, c, c, 30, 100)).toBe(2); // izquierda (180°)
  });

  it('fuera del anillo no hay porción', () => {
    expect(sliceAt(shares, c, c, c, 30, 100)).toBeNull(); // en el agujero
    expect(sliceAt(shares, c + 150, c, c, 30, 100)).toBeNull(); // afuera
  });
});
