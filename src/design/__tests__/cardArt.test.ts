import { describe, expect, it } from '@jest/globals';

import { defaultWalletArtFor, stripArtFor, stripArts, walletArts, type WalletArtKey } from '../cardArt';

describe('tarjetas: un diseño, con su franja a juego (decisión 0031)', () => {
  it('cada diseño de la Billetera tiene una franja del Inicio que existe', () => {
    for (const key of Object.keys(walletArts) as WalletArtKey[]) {
      expect(stripArts).toHaveProperty(stripArtFor(key));
    }
  });

  it('Bancolombia Noche y Arcoíris usan la franja más parecida', () => {
    expect(stripArtFor('bancolombia-noche')).toBe('bancolombia-negra');
    expect(stripArtFor('bancolombia-arcoiris')).toBe('bancolombia-trazos');
    expect(stripArtFor('nequi-original')).toBe('nequi-original');
  });

  it('el diseño por defecto sale del nombre de la cuenta', () => {
    expect(defaultWalletArtFor('Mi Nequi')).toBe('nequi-original');
    expect(defaultWalletArtFor('Bancolombia ahorros')).toBe('bancolombia-noche');
    expect(defaultWalletArtFor('Efectivo')).toBe('efectivo-cmr');
    expect(defaultWalletArtFor('Daviplata')).toBe('generico');
  });
});
