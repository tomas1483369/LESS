// Diseños de las tarjetas de cuenta, elegibles por una clave.
// Los 20 diseños ilustrados viven en `cardArtSvg.ts` (completos) y `cardArtStrip.ts` (franja);
// `generico` es el diseño original de LESS: la tinta de la cuenta con guilloche.

import type { ReactNode } from 'react';
import { SvgXml } from 'react-native-svg';

import { cardArtStrip } from './cardArtStrip';
import { cardArtSvg } from './cardArtSvg';
import { Guilloche } from './components/Guilloche';
import { accountInks, type AccountInk } from './tokens';

export type CardSize = 'compact' | 'stacked' | 'full';

type ArtProps = {
  /** Alto de la zona de dibujo en dp. */
  h: number;
  size: CardSize;
  ink: AccountInk;
};

export type CardArt = {
  family: string;
  label: string;
  background: (ink: AccountInk) => string;
  /** Texto principal y secundario sobre el arte (≥ 4.5:1). */
  fg: string;
  fgMuted: string;
  Art: (p: ArtProps) => ReactNode;
};

/**
 * Dos versiones del mismo diseño: la completa para la tarjeta grande (Billetera)
 * y la de franja para la pila del Inicio, pensada para 96 dp de alto.
 */
function svgArt(full: string, strip: string) {
  return function SvgCardArt({ size }: ArtProps) {
    return (
      <SvgXml
        xml={size === 'full' ? full : strip}
        width="100%"
        height="100%"
        preserveAspectRatio={size === 'full' ? 'xMaxYMid slice' : 'xMaxYMax slice'}
      />
    );
  };
}

const illustrated = Object.fromEntries(
  Object.entries(cardArtSvg).map(([key, spec]) => [
    key,
    {
      family: spec.family,
      label: spec.label,
      background: () => spec.background,
      fg: spec.fg,
      fgMuted: spec.fgMuted,
      Art: svgArt(spec.xml, cardArtStrip[key as keyof typeof cardArtStrip]),
    } satisfies CardArt,
  ]),
) as unknown as Record<keyof typeof cardArtSvg, CardArt>;

export const cardArts = {
  ...illustrated,
  generico: {
    family: 'Otras cuentas',
    label: 'Tinta',
    background: (ink: AccountInk) => accountInks[ink],
    fg: '#FFFFFF',
    fgMuted: 'rgba(255,255,255,0.8)',
    Art: ({ h, size }: ArtProps) =>
      size === 'full' ? (
        <>
          <Guilloche cx={300} cy={170} rings={20} step={9} color="rgba(255,255,255,0.16)" />
          <Guilloche cx={40} cy={-20} rings={8} step={10} color="rgba(255,255,255,0.16)" />
        </>
      ) : (
        <Guilloche cx={size === 'stacked' ? 330 : 120} cy={h} rings={10} step={6} color="rgba(255,255,255,0.16)" />
      ),
  } satisfies CardArt,
};

export type CardArtKey = keyof typeof cardArts;

/** Diseños agrupados por cuenta, para el selector de «Editar cuenta». */
export const cardArtFamilies: { family: string; keys: CardArtKey[] }[] = [
  { family: 'Nequi', keys: ['nequi-vueltiao', 'nequi-teleferico', 'nequi-flores', 'nequi-wayuu'] },
  { family: 'Bancolombia', keys: ['bancolombia-arcos', 'bancolombia-cafe', 'bancolombia-noche', 'bancolombia-vueltiao'] },
  { family: 'Nu', keys: ['nu-morado', 'nu-degradado', 'nu-metal', 'nu-formas'] },
  { family: 'Davivienda', keys: ['davivienda-balcones', 'davivienda-colonial', 'davivienda-acordeon', 'davivienda-zocalos'] },
  { family: 'Efectivo', keys: ['efectivo-ruana', 'efectivo-esmeraldas', 'efectivo-chiva', 'efectivo-mono'] },
  { family: 'Otras cuentas', keys: ['generico'] },
];

/**
 * Diseño por defecto según el nombre de la cuenta, mientras la cuenta no tenga uno
 * elegido: el primero de su familia, o la tinta para cualquier otra cuenta.
 */
export function defaultArtFor(accountName: string): CardArtKey {
  const n = accountName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (n.includes('nequi')) return 'nequi-vueltiao';
  if (n.includes('bancolombia')) return 'bancolombia-arcos';
  if (n.includes('davivienda')) return 'davivienda-balcones';
  if (n.includes('nubank') || /\bnu\b/.test(n)) return 'nu-morado';
  if (n.includes('efectivo')) return 'efectivo-ruana';
  return 'generico';
}
