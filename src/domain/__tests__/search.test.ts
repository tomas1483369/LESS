import { describe, expect, it } from '@jest/globals';

import { matchesSearch } from '../search';

describe('matchesSearch', () => {
  const fields = ['Almuerzo corrientazo', 'Comida', 'Nequi', 'con Ana'];

  it('vacío coincide con todo', () => {
    expect(matchesSearch(fields, '')).toBe(true);
    expect(matchesSearch(fields, '   ')).toBe(true);
  });

  it('ignora mayúsculas y tildes', () => {
    expect(matchesSearch(['Educación'], 'educacion')).toBe(true);
    expect(matchesSearch(fields, 'ALMUERZO')).toBe(true);
  });

  it('todas las palabras deben aparecer, en cualquier campo', () => {
    expect(matchesSearch(fields, 'almuerzo nequi')).toBe(true);
    expect(matchesSearch(fields, 'almuerzo bancolombia')).toBe(false);
  });

  it('busca montos con o sin puntos de miles', () => {
    expect(matchesSearch(['Arriendo', '1350000'], '1.350.000')).toBe(true);
    expect(matchesSearch(['Arriendo', '1350000'], '1350')).toBe(true);
  });
});
