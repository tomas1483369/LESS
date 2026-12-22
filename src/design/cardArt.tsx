// Diseños de las tarjetas de cuenta (decisión 0031): se elige uno, para la Billetera (tarjeta completa),
// y la pila del Inicio usa su franja a juego (`stripArtFor`). Los ilustrados viven en `cardArtSvg.ts` y
// `cardArtStrip.ts`; `generico` es el diseño original de LESS: la tinta de la cuenta con guilloche.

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
  /** Chip de la tarjeta en la Billetera (el efectivo, plateado como la CMR). */
  chip: 'gold' | 'silver';
  Art: (p: ArtProps) => ReactNode;
};

function svgArt(xml: string, align: 'xMaxYMid' | 'xMaxYMax') {
  return function SvgCardArt(_: ArtProps) {
    return <SvgXml xml={xml} width="100%" height="100%" preserveAspectRatio={`${align} slice`} />;
  };
}

const generico = (strip: boolean): CardArt => ({
  family: 'Otras cuentas',
  label: 'Tinta',
  background: (ink: AccountInk) => accountInks[ink],
  fg: '#FFFFFF',
  fgMuted: 'rgba(255,255,255,0.8)',
  chip: 'gold',
  Art: ({ h, size }: ArtProps) =>
    !strip && size === 'full' ? (
      <>
        <Guilloche cx={300} cy={170} rings={20} step={9} color="rgba(255,255,255,0.16)" />
        <Guilloche cx={40} cy={-20} rings={8} step={10} color="rgba(255,255,255,0.16)" />
      </>
    ) : (
      <Guilloche cx={size === 'stacked' ? 330 : 120} cy={h} rings={10} step={6} color="rgba(255,255,255,0.16)" />
    ),
});

/** Diseños de la Billetera (tarjeta completa). */
export const walletArts = {
  ...(Object.fromEntries(
    Object.entries(cardArtSvg).map(([key, s]) => [
      key,
      { family: s.family, label: s.label, background: () => s.background, fg: s.fg, fgMuted: s.fgMuted, chip: s.chip, Art: svgArt(s.xml, 'xMaxYMid') } satisfies CardArt,
    ]),
  ) as unknown as Record<keyof typeof cardArtSvg, CardArt>),
  generico: generico(false),
};

/** Diseños de la pila del Inicio (franja). */
export const stripArts = {
  ...(Object.fromEntries(
    Object.entries(cardArtStrip).map(([key, s]) => [
      key,
      { family: s.family, label: s.label, background: () => s.background, fg: s.fg, fgMuted: s.fgMuted, chip: 'gold', Art: svgArt(s.xml, 'xMaxYMax') } satisfies CardArt,
    ]),
  ) as unknown as Record<keyof typeof cardArtStrip, CardArt>),
  generico: generico(true),
};

export type WalletArtKey = keyof typeof walletArts;
export type StripArtKey = keyof typeof stripArts;

function families<K extends string>(arts: Record<K, CardArt>): { family: string; keys: K[] }[] {
  const out: { family: string; keys: K[] }[] = [];
  for (const key of Object.keys(arts) as K[]) {
    const family = arts[key].family;
    const group = out.find((g) => g.family === family);
    if (group) group.keys.push(key);
    else out.push({ family, keys: [key] });
  }
  return out;
}

/** Diseños agrupados por cuenta, para el selector de «Editar cuenta». */
export const walletFamilies = families(walletArts);

/** El banco de la cuenta según su nombre, para elegir el diseño por defecto. */
function bankOf(accountName: string): 'nequi' | 'bancolombia' | 'davivienda' | 'nu' | 'efectivo' | null {
  const n = accountName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (n.includes('nequi')) return 'nequi';
  if (n.includes('bancolombia')) return 'bancolombia';
  if (n.includes('davivienda')) return 'davivienda';
  if (n.includes('nubank') || /\bnu\b/.test(n)) return 'nu';
  if (n.includes('efectivo')) return 'efectivo';
  return null;
}

const DEFAULT_WALLET: Record<NonNullable<ReturnType<typeof bankOf>>, WalletArtKey> = {
  nequi: 'nequi-original',
  bancolombia: 'bancolombia-noche',
  davivienda: 'davivienda-roja',
  nu: 'nu-moradita',
  efectivo: 'efectivo-cmr',
};

/** Diseño de la Billetera por defecto según el nombre, mientras la cuenta no tenga uno elegido. */
export function defaultWalletArtFor(accountName: string): WalletArtKey {
  const bank = bankOf(accountName);
  return bank ? DEFAULT_WALLET[bank] : 'generico';
}

// Diseños de la Billetera sin franja propia: la más parecida de su banco.
const STRIP_FALLBACK: Partial<Record<WalletArtKey, StripArtKey>> = {
  'bancolombia-noche': 'bancolombia-negra',
  'bancolombia-arcoiris': 'bancolombia-trazos',
};

/** La franja del Inicio que va a juego con un diseño de la Billetera. */
export function stripArtFor(wallet: WalletArtKey): StripArtKey {
  if (Object.prototype.hasOwnProperty.call(stripArts, wallet)) return wallet as StripArtKey;
  return STRIP_FALLBACK[wallet] ?? 'generico';
}
