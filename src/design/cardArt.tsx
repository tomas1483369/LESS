// Arte de las tarjetas de cuenta, elegible por una clave de diseño.
// Diseños PROPIOS de LESS: toman la paleta y el tipo de dibujo de cada cuenta,
// con detalles colombianos (palmas de cera, topografía, Caño Cristales, la ruana),
// nunca logos, marcas, billetes reales ni ilustraciones oficiales.
// Todo se dibuja con Views (sin react-native-svg) para no pedir una build nueva.

import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Guilloche } from './components/Guilloche';
import { accountInks, type AccountInk } from './tokens';

export type CardSize = 'compact' | 'stacked' | 'full';

type ArtProps = {
  /** Alto de la zona de dibujo en dp; el arte escala con él (196 = tarjeta grande). */
  h: number;
  size: CardSize;
  ink: AccountInk;
};

export type CardArt = {
  label: string;
  /** Fondo de la tarjeta. */
  background: (ink: AccountInk) => string;
  /** Texto principal y secundario sobre ese fondo (≥ 4.5:1). */
  fg: string;
  fgMuted: string;
  Art: (p: ArtProps) => ReactNode;
};

// ── Piezas ───────────────────────────────────────────────────────────────

type Anchor = { left?: number; right?: number; top?: number; bottom?: number };

/** Anillo (o arco, si queda recortado por el borde de la tarjeta). */
function Ring({ at, r, w, color, opacity = 1 }: { at: Anchor; r: number; w: number; color: string; opacity?: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        left: at.left !== undefined ? at.left - r : undefined,
        right: at.right !== undefined ? at.right - r : undefined,
        top: at.top !== undefined ? at.top - r : undefined,
        bottom: at.bottom !== undefined ? at.bottom - r : undefined,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        borderWidth: w,
        borderColor: color,
        opacity,
      }}
    />
  );
}

function Block({ at, w, h, color, radius = 4, rotate = 0 }: { at: Anchor; w: number; h: number; color: string; radius?: number; rotate?: number }) {
  return (
    <View
      style={{
        position: 'absolute',
        ...at,
        width: w,
        height: h,
        borderRadius: radius,
        backgroundColor: color,
        transform: [{ rotate: `${rotate}deg` }],
      }}
    />
  );
}

/**
 * Palma de cera (el árbol nacional) en línea: tronco alto y una corona de hojas.
 * `right` y `bottom` ubican la base del tronco.
 */
function WaxPalm({ right, bottom, height, s, color, line = 1.5 }: { right: number; bottom: number; height: number; s: number; color: string; line?: number }) {
  const frond = 30 * s;
  const crownBottom = bottom + height;
  // Ángulos en grados de pantalla (y hacia abajo): las hojas abren hacia arriba y caen a los lados.
  const angles = [200, 222, 248, 292, 318, 340, 165, 15];
  return (
    <>
      <View style={{ position: 'absolute', right: right - line / 2, bottom, width: line, height, backgroundColor: color }} />
      {angles.map((deg) => {
        const t = (deg * Math.PI) / 180;
        // Cada hoja gira sobre su centro; se corre medio largo para que nazca en la corona.
        const dx = (frond / 2) * Math.cos(t);
        const dy = (frond / 2) * Math.sin(t);
        return (
          <View
            key={deg}
            style={{
              position: 'absolute',
              right: right - dx - frond / 2,
              bottom: crownBottom - dy - line / 2,
              width: frond,
              height: line,
              borderRadius: line,
              backgroundColor: color,
              transform: [{ rotate: `${deg}deg` }],
            }}
          />
        );
      })}
    </>
  );
}

/** Curvas de nivel: óvalos anidados, como un mapa topográfico de la cordillera. */
function Contours({ right, bottom, count, step, s, color, rotate = -14 }: { right: number; bottom: number; count: number; step: number; s: number; color: string; rotate?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const w = (60 + i * step * 1.8) * s;
        const h = (26 + i * step) * s;
        const drift = i * 3 * s;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              right: right - w / 2 + drift,
              bottom: bottom - h / 2 - drift / 2,
              width: w,
              height: h,
              borderRadius: h / 2,
              borderWidth: 1.2,
              borderColor: color,
              transform: [{ rotate: `${rotate}deg` }],
            }}
          />
        );
      })}
    </>
  );
}

// ── Paletas ──────────────────────────────────────────────────────────────

const WHITE = '#FFFFFF';
const WHITE_MUTED = 'rgba(255,255,255,0.8)';

const NQ = { night: '#22041F', magenta: '#DA0081', magentaDeep: '#B8006B', pink: '#F04DA6' };
const BC = { yellow: '#FDDA24', ink: '#1B1B1B', violet: '#8459A6', green: '#0E9C72', orange: '#EC7A39', pink: '#F2B3CF', sky: '#59BFE3', black: '#1C1C1E' };
const NU = { purple: '#820AD1', night: '#2D0A45', lilac: '#C98BF0' };
const DV = { red: '#D7141E', redDeep: '#A50E16', paper: '#F6F2EE', ink: '#2A1A1A' };
const EF = {
  sage: '#55654A',
  sageLine: 'rgba(233,226,196,0.6)',
  teal: '#1E5A66',
  river: '#D8334A',
  riverPink: '#F07C8C',
  riverYellow: '#F2C14E',
  wool: '#3A3330',
  woolA: '#5C514A',
  woolB: '#7A6C61',
  cream: '#EFE6D2',
};

// ── Diseños ──────────────────────────────────────────────────────────────

export const cardArts = {
  // ── Nequi: noche berenjena con dibujo de línea en magenta.
  'nequi-palmas': {
    label: 'Nequi · Palmas de cera',
    background: () => NQ.night,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <Ring at={{ right: 120 * s, bottom: -260 * s }} r={300 * s} w={1.5} color={NQ.magentaDeep} opacity={0.8} />
          <WaxPalm right={150 * s} bottom={30 * s} height={86 * s} s={s * 0.8} color={NQ.magentaDeep} />
          <WaxPalm right={92 * s} bottom={26 * s} height={124 * s} s={s} color={NQ.magenta} />
          <WaxPalm right={46 * s} bottom={24 * s} height={70 * s} s={s * 0.7} color={NQ.pink} />
          <Block at={{ right: 18 * s, bottom: 18 * s }} w={18 * s} h={18 * s} radius={4 * s} color={NQ.magenta} />
        </>
      );
    },
  },
  'nequi-cable': {
    label: 'Nequi · Teleférico',
    background: () => NQ.night,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      // Cable: un arco muy abierto que pasa por debajo de la línea de texto.
      const cx = 160 * s;
      const cy = 900 * s;
      const R = 820 * s;
      const cabin = (deg: number) => {
        const t = (deg * Math.PI) / 180;
        const right = cx - R * Math.sin(t);
        const top = cy - R * Math.cos(t);
        return (
          <View key={deg} style={{ position: 'absolute', right: right - 11 * s, top, alignItems: 'center' }}>
            <View style={{ width: 1.5, height: 10 * s, backgroundColor: NQ.pink }} />
            <View style={{ width: 22 * s, height: 19 * s, borderRadius: 5 * s, borderWidth: 1.5, borderColor: NQ.pink }} />
          </View>
        );
      };
      return (
        <>
          <Ring at={{ right: 40 * s, bottom: -150 * s }} r={210 * s} w={1.5} color={NQ.magentaDeep} opacity={0.8} />
          <Ring at={{ right: -90 * s, bottom: -170 * s }} r={220 * s} w={1.5} color={NQ.magentaDeep} opacity={0.6} />
          <Ring at={{ right: cx, top: cy }} r={R} w={1.5} color={NQ.magenta} />
          {cabin(8)}
          {cabin(-9)}
          <Block at={{ right: 22 * s, bottom: 22 * s }} w={18 * s} h={18 * s} radius={4 * s} color={NQ.magenta} />
        </>
      );
    },
  },

  // ── Bancolombia: arcos gruesos de colores.
  'bancolombia-arcos': {
    label: 'Bancolombia · Arcos',
    background: () => BC.yellow,
    fg: BC.ink,
    fgMuted: 'rgba(27,27,27,0.72)',
    Art: ({ h }) => {
      const s = h / 196;
      const at = { right: -30 * s, bottom: -40 * s };
      return (
        <>
          <Ring at={at} r={170 * s} w={16 * s} color={BC.violet} />
          <Ring at={at} r={148 * s} w={9 * s} color={BC.pink} />
          <Ring at={at} r={124 * s} w={16 * s} color={BC.green} />
          <Ring at={at} r={100 * s} w={14 * s} color={BC.orange} />
          <Ring at={at} r={78 * s} w={10 * s} color={BC.sky} />
        </>
      );
    },
  },
  'bancolombia-noche': {
    label: 'Bancolombia · Noche',
    background: () => BC.black,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      const at = { right: -30 * s, bottom: -40 * s };
      return (
        <>
          <Ring at={at} r={170 * s} w={14 * s} color={BC.yellow} />
          <Ring at={at} r={146 * s} w={8 * s} color={BC.violet} />
          <Ring at={at} r={122 * s} w={14 * s} color={BC.yellow} opacity={0.55} />
        </>
      );
    },
  },

  // ── Nu: morado, con la cordillera en curvas de nivel.
  'nu-cordillera': {
    label: 'Nu · Cordillera',
    background: () => NU.purple,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      return <Contours right={40 * s} bottom={40 * s} count={8} step={14} s={s} color="rgba(255,255,255,0.28)" />;
    },
  },
  'nu-noche': {
    label: 'Nu · Noche lila',
    background: () => NU.night,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <Contours right={40 * s} bottom={30 * s} count={7} step={15} s={s} color="rgba(201,139,240,0.45)" rotate={10} />
          <View
            style={{
              position: 'absolute',
              right: 50 * s,
              bottom: 22 * s,
              width: 20 * s,
              height: 20 * s,
              borderRadius: 10 * s,
              backgroundColor: NU.lilac,
            }}
          />
        </>
      );
    },
  },

  // ── Davivienda: rojo y blanco, con montañas.
  'davivienda-roja': {
    label: 'Davivienda · Roja',
    background: () => DV.red,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <Block at={{ right: -40 * s, bottom: -90 * s }} w={220 * s} h={150 * s} radius={24 * s} rotate={-28} color={DV.redDeep} />
          <Block at={{ right: 70 * s, bottom: -110 * s }} w={180 * s} h={150 * s} radius={24 * s} rotate={32} color="rgba(165,14,22,0.7)" />
          <Contours right={50 * s} bottom={50 * s} count={6} step={12} s={s} color="rgba(255,255,255,0.22)" />
        </>
      );
    },
  },
  'davivienda-blanca': {
    label: 'Davivienda · Blanca',
    background: () => DV.paper,
    fg: DV.ink,
    fgMuted: 'rgba(42,26,26,0.72)',
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <Block at={{ right: -60 * s, bottom: -70 * s }} w={260 * s} h={110 * s} radius={20 * s} rotate={-24} color={DV.red} />
          <Block at={{ right: -40 * s, bottom: 28 * s }} w={200 * s} h={10 * s} radius={5 * s} rotate={-24} color={DV.red} />
        </>
      );
    },
  },

  // ── Efectivo: diseños propios con el país adentro.
  'efectivo-cocora': {
    label: 'Efectivo · Cocora',
    background: () => EF.sage,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <Contours right={80 * s} bottom={10 * s} count={7} step={14} s={s} color="rgba(233,226,196,0.22)" rotate={-6} />
          <WaxPalm right={130 * s} bottom={0} height={110 * s} s={s * 0.85} color={EF.sageLine} />
          <WaxPalm right={70 * s} bottom={0} height={150 * s} s={s} color={EF.sageLine} />
          <WaxPalm right={24 * s} bottom={0} height={92 * s} s={s * 0.75} color={EF.sageLine} />
        </>
      );
    },
  },
  'efectivo-cano': {
    label: 'Efectivo · Caño Cristales',
    background: () => EF.teal,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      // El río de cinco colores: cintas rojas, rosadas y amarillas que serpentean.
      return (
        <>
          <Ring at={{ right: 40 * s, bottom: -120 * s }} r={150 * s} w={14 * s} color={EF.river} />
          <Ring at={{ right: -110 * s, top: -20 * s }} r={140 * s} w={10 * s} color={EF.riverPink} />
          <Ring at={{ right: 40 * s, bottom: -120 * s }} r={124 * s} w={5 * s} color={EF.riverYellow} />
          <Ring at={{ right: -110 * s, top: -20 * s }} r={118 * s} w={4 * s} color={EF.river} opacity={0.8} />
        </>
      );
    },
  },
  'efectivo-arriero': {
    label: 'Efectivo · Arriero',
    background: () => EF.wool,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      // Franjas de ruana y un sombrero aguadeño.
      return (
        <>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <View
              key={i}
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                right: (6 + i * 18) * s,
                width: (i % 2 === 0 ? 8 : 4) * s,
                backgroundColor: i % 3 === 0 ? EF.woolB : EF.woolA,
              }}
            />
          ))}
          <View style={{ position: 'absolute', right: 34 * s, bottom: 34 * s, alignItems: 'center' }}>
            <View
              style={{
                width: 54 * s,
                height: 30 * s,
                borderTopLeftRadius: 16 * s,
                borderTopRightRadius: 16 * s,
                backgroundColor: EF.cream,
              }}
            />
            <View style={{ width: 54 * s, height: 7 * s, backgroundColor: '#1A1614' }} />
            <View style={{ width: 104 * s, height: 13 * s, borderRadius: 7 * s, backgroundColor: EF.cream, marginTop: -2 * s }} />
          </View>
        </>
      );
    },
  },

  // ── Genérico: la tinta de la cuenta con guilloche (el diseño original de LESS).
  generico: {
    label: 'Genérico · Tinta',
    background: (ink) => accountInks[ink],
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h, size }) =>
      size === 'full' ? (
        <>
          <Guilloche cx={300} cy={170} rings={20} step={9} color="rgba(255,255,255,0.16)" />
          <Guilloche cx={40} cy={-20} rings={8} step={10} color="rgba(255,255,255,0.16)" />
        </>
      ) : (
        <Guilloche cx={120} cy={h} rings={10} step={6} color="rgba(255,255,255,0.16)" />
      ),
  },
} satisfies Record<string, CardArt>;

export type CardArtKey = keyof typeof cardArts;

/** Diseños agrupados por cuenta, para el selector de «Editar cuenta». */
export const cardArtFamilies: { family: string; keys: CardArtKey[] }[] = [
  { family: 'Nequi', keys: ['nequi-palmas', 'nequi-cable'] },
  { family: 'Bancolombia', keys: ['bancolombia-arcos', 'bancolombia-noche'] },
  { family: 'Nu', keys: ['nu-cordillera', 'nu-noche'] },
  { family: 'Davivienda', keys: ['davivienda-roja', 'davivienda-blanca'] },
  { family: 'Efectivo', keys: ['efectivo-cocora', 'efectivo-cano', 'efectivo-arriero'] },
  { family: 'Otras cuentas', keys: ['generico'] },
];
