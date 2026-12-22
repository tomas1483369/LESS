import { describe, expect, it } from '@jest/globals';

import { normalizeUrl } from '../links';

describe('normalizeUrl', () => {
  it('acepta enlaces con o sin https y rechaza texto que no es enlace', () => {
    expect(normalizeUrl('https://tienda.co/p')).toBe('https://tienda.co/p');
    expect(normalizeUrl('  tienda.co/p ')).toBe('https://tienda.co/p');
    expect(normalizeUrl('hola mundo')).toBeNull();
    expect(normalizeUrl('javascript:alert(1)')).toBeNull();
  });
});
