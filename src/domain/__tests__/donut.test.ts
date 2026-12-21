import { describe, expect, it } from '@jest/globals';

import { angleAt, angleDelta, donutArcs, sliceAt } from '../donut';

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
    expect(sliceAt(shares, c + 50, c, c, c, 30, 100)).toBe(0); // derecha (0°) → primera mitad
    expect(sliceAt(shares, c - 10, c + 60, c, c, 30, 100)).toBe(1); // abajo, un poco a la izquierda (~99°)
    expect(sliceAt(shares, c - 60, c, c, c, 30, 100)).toBe(2); // izquierda (180°)
  });

  it('usa centros distintos en x e y (gráfica más ancha que alta)', () => {
    // Centro en (200, 100): un punto 50 a la derecha del centro está en 0°, dentro de la primera mitad.
    expect(sliceAt(shares, 250, 100, 200, 100, 30, 100)).toBe(0);
    expect(sliceAt(shares, 140, 100, 200, 100, 30, 100)).toBe(2); // 60 a la izquierda (180°)
  });

  it('fuera del anillo no hay porción', () => {
    expect(sliceAt(shares, c, c, c, c, 30, 100)).toBeNull(); // en el agujero
    expect(sliceAt(shares, c + 150, c, c, c, 30, 100)).toBeNull(); // afuera
  });
});

describe('dona girada', () => {
  it('donutArcs y sliceAt tienen en cuenta el giro', () => {
    expect(donutArcs([0.5, 0.5], 90)).toEqual([
      { start: 0, end: 180 },
      { start: 180, end: 360 },
    ]);
    // Girada 90°, la primera mitad queda abajo (0°..180°) y la segunda arriba.
    expect(sliceAt([0.5, 0.5], 100, 160, 100, 100, 30, 100, 90)).toBe(0);
    expect(sliceAt([0.5, 0.5], 100, 40, 100, 100, 30, 100, 90)).toBe(1);
  });

  it('angleAt da el ángulo del punto desde el centro', () => {
    expect(angleAt(150, 100, 100)).toBeCloseTo(0);
    expect(angleAt(100, 150, 100)).toBeCloseTo(90);
    expect(angleDelta(170, -170)).toBeCloseTo(20); // cruza ±180 por el camino corto
  });
});
