import { describe, expect, it } from '@jest/globals';

import { bytesToBase64, normalizeUrl, parseLinkPreview, parsePrice } from '../linkPreview';

describe('parseLinkPreview', () => {
  const html = `<html><head>
    <meta property="og:title" content="Audífonos Inalámbricos XYZ &amp; Estuche">
    <meta property="og:image" content="/img/audifonos.jpg">
    <meta property="product:price:amount" content="249900">
    <title>No se usa</title></head></html>`;

  it('lee título, imagen (resuelta contra la página) y precio', () => {
    expect(parseLinkPreview(html, 'https://tienda.co/p/123')).toEqual({
      title: 'Audífonos Inalámbricos XYZ & Estuche',
      image: 'https://tienda.co/img/audifonos.jpg',
      price: 249_900,
    });
  });

  it('usa alternativas: twitter:image, <title> e itemprop price; atributos en cualquier orden', () => {
    const alt = `<meta content="https://cdn.x/a.png" name="twitter:image"><title> Silla gamer </title><span itemprop="price" content="1.350.000">`;
    expect(parseLinkPreview(alt, 'https://x.co/s')).toEqual({ title: 'Silla gamer', image: 'https://cdn.x/a.png', price: 1_350_000 });
  });

  it('sin datos: todo null', () => {
    expect(parseLinkPreview('<html></html>', 'https://x.co')).toEqual({ title: null, image: null, price: null });
  });
});

describe('parsePrice', () => {
  it('entiende pesos con puntos, comas decimales y decimales con punto', () => {
    expect(parsePrice('249900')).toBe(249_900);
    expect(parsePrice('1.350.000')).toBe(1_350_000);
    expect(parsePrice('$ 89.990')).toBe(89_990);
    expect(parsePrice('89990.00')).toBe(89_990);
    expect(parsePrice('1.299.900,50')).toBe(1_299_901);
    expect(parsePrice('gratis')).toBeNull();
  });
});

describe('normalizeUrl', () => {
  it('acepta enlaces con o sin https y rechaza texto que no es enlace', () => {
    expect(normalizeUrl('https://tienda.co/p')).toBe('https://tienda.co/p');
    expect(normalizeUrl('  tienda.co/p ')).toBe('https://tienda.co/p');
    expect(normalizeUrl('hola mundo')).toBeNull();
    expect(normalizeUrl('javascript:alert(1)')).toBeNull();
  });
});

describe('bytesToBase64', () => {
  it('codifica como btoa', () => {
    expect(bytesToBase64(new Uint8Array([77, 97, 110]))).toBe('TWFu');
    expect(bytesToBase64(new Uint8Array([77, 97]))).toBe('TWE=');
    expect(bytesToBase64(new Uint8Array([77]))).toBe('TQ==');
  });
});

describe('casos de la revisión', () => {
  it('descarta precios absurdos (más de 12 cifras)', () => {
    expect(parsePrice('123456789012345678')).toBeNull();
    expect(parsePrice('999999999999')).toBe(999999999999);
  });

  it('no toma como pesos un precio en otra moneda', () => {
    const usd = '<meta property="product:price:amount" content="25.99"><meta property="product:price:currency" content="USD">';
    expect(parseLinkPreview(usd, 'https://a.com/').price).toBeNull();
    const cop = '<meta property="product:price:amount" content="89990"><meta property="product:price:currency" content="COP">';
    expect(parseLinkPreview(cop, 'https://a.com/').price).toBe(89990);
  });

  it('respeta los apóstrofes dentro de comillas dobles y no confunde data-content', () => {
    const html = `<meta property="og:title" data-content="malo" content="Zapatos 'Air' Max">`;
    expect(parseLinkPreview(html, 'https://a.com/').title).toBe("Zapatos 'Air' Max");
  });
});
