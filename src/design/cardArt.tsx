// Arte de las tarjetas de cuenta, elegible por una clave de diseño.
// Diseños PROPIOS de LESS: toman la paleta y el tipo de dibujo de cada cuenta,
// con detalles colombianos (vueltiao, mochila wayuu, petroglifos, palmas de cera,
// chiva, Pacífico, Caño Cristales, la ruana),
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

/** Triángulo con el truco de los bordes: punta arriba (`up`) o abajo. */
function Triangle({ at, w, h, color, up = true }: { at: Anchor; w: number; h: number; color: string; up?: boolean }) {
  return (
    <View
      style={{
        position: 'absolute',
        ...at,
        width: 0,
        height: 0,
        borderLeftWidth: w / 2,
        borderRightWidth: w / 2,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        ...(up ? { borderBottomWidth: h, borderBottomColor: color } : { borderTopWidth: h, borderTopColor: color }),
      }}
    />
  );
}

/**
 * Franja de zigzag como la trenza del sombrero vueltiao: triángulos alternos
 * de dos colores, de borde a borde. `top` ubica la franja.
 */
function Vueltiao({ top, h, s, a, b }: { top: number; h: number; s: number; a: string; b: string }) {
  const w = h * 1.2;
  const n = Math.ceil((440 * s) / (w / 2)) + 2;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Triangle key={i} at={{ left: (i * w) / 2 - w / 2, top }} w={w} h={h} color={i % 2 === 0 ? a : b} up={i % 2 === 0} />
      ))}
    </>
  );
}

/** Rombo (cuadrado girado 45°), centrado en `right`/`bottom`. */
function Diamond({ right, bottom, size, color, border }: { right: number; bottom: number; size: number; color: string; border?: string }) {
  return (
    <View
      style={{
        position: 'absolute',
        right: right - size / 2,
        bottom: bottom - size / 2,
        width: size,
        height: size,
        backgroundColor: color,
        borderWidth: border ? 1.5 : 0,
        borderColor: border,
        transform: [{ rotate: '45deg' }],
      }}
    />
  );
}

/** Casa colonial de fachada: muros, techo, puerta y ventana. */
function House({ right, bottom, w, h, s, wall, roof, detail }: { right: number; bottom: number; w: number; h: number; s: number; wall: string; roof: string; detail: string }) {
  const roofH = h * 0.42;
  return (
    <>
      <Triangle at={{ right: right - 4 * s, bottom: bottom + h - 1 }} w={w + 8 * s} h={roofH} color={roof} />
      <View style={{ position: 'absolute', right, bottom, width: w, height: h, backgroundColor: wall }} />
      <View style={{ position: 'absolute', right: right + w * 0.18, bottom, width: w * 0.26, height: h * 0.55, borderTopLeftRadius: w * 0.13, borderTopRightRadius: w * 0.13, backgroundColor: detail }} />
      <View style={{ position: 'absolute', right: right + w * 0.6, bottom: bottom + h * 0.4, width: w * 0.22, height: h * 0.28, backgroundColor: detail }} />
    </>
  );
}

/** Fila de olas: medios anillos uno al lado del otro, recortados por la mitad. */
function Waves({ bottom, r, s, color, w = 2, offset = 0 }: { bottom: number; r: number; s: number; color: string; w?: number; offset?: number }) {
  const n = Math.ceil((440 * s) / (r * 2)) + 1;
  return (
    <View style={{ position: 'absolute', left: -offset, right: 0, bottom, height: r, overflow: 'hidden', flexDirection: 'row' }}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={{ width: r * 2, height: r * 2, borderRadius: r, borderWidth: w, borderColor: color }} />
      ))}
    </View>
  );
}

/** Espiral de petroglifo aproximada con anillos que se corren poco a poco. */
function Spiral({ right, bottom, s, color, turns = 5 }: { right: number; bottom: number; s: number; color: string; turns?: number }) {
  return (
    <>
      {Array.from({ length: turns }, (_, i) => (
        <Ring key={i} at={{ right: right + i * 2 * s, bottom: bottom + i * 1.5 * s }} r={(5 + i * 6) * s} w={1.8} color={color} />
      ))}
    </>
  );
}

/** Chiva de lado: carrocería de franjas, ventanas, parrilla con equipaje y ruedas. */
function Chiva({ right, bottom, s }: { right: number; bottom: number; s: number }) {
  const W = 132 * s;
  const H = 58 * s;
  const stripes = ['#F2C14E', '#D8334A', '#2E8B57', '#2B6CB0'];
  return (
    <>
      {/* Equipaje en la parrilla */}
      <View style={{ position: 'absolute', right: right + 14 * s, bottom: bottom + H + 4 * s, width: W - 28 * s, height: 2, backgroundColor: '#F6EBD0' }} />
      <View style={{ position: 'absolute', right: right + 24 * s, bottom: bottom + H + 6 * s, width: 22 * s, height: 12 * s, borderRadius: 3 * s, backgroundColor: '#D8334A' }} />
      <View style={{ position: 'absolute', right: right + 52 * s, bottom: bottom + H + 6 * s, width: 16 * s, height: 9 * s, borderRadius: 3 * s, backgroundColor: '#F2C14E' }} />
      <View style={{ position: 'absolute', right: right + 74 * s, bottom: bottom + H + 6 * s, width: 26 * s, height: 14 * s, borderRadius: 3 * s, backgroundColor: '#2E8B57' }} />
      {/* Carrocería */}
      <View style={{ position: 'absolute', right, bottom: bottom + 8 * s, width: W, height: H, borderRadius: 9 * s, overflow: 'hidden', backgroundColor: '#F6EBD0' }}>
        {stripes.map((c, i) => (
          <View key={c} style={{ position: 'absolute', left: 0, right: 0, bottom: (4 + i * 6) * s, height: 4 * s, backgroundColor: c }} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={{ position: 'absolute', top: 7 * s, left: (10 + i * 23) * s, width: 17 * s, height: 16 * s, borderRadius: 3 * s, backgroundColor: '#1F3A68' }} />
        ))}
      </View>
      {/* Ruedas */}
      {[22, 98].map((x) => (
        <View key={x} style={{ position: 'absolute', right: right + x * s, bottom, width: 18 * s, height: 18 * s, borderRadius: 9 * s, backgroundColor: '#1A1614', borderWidth: 3 * s, borderColor: '#F2C14E' }} />
      ))}
    </>
  );
}

// ── Paletas ──────────────────────────────────────────────────────────────

const WHITE = '#FFFFFF';
const WHITE_MUTED = 'rgba(255,255,255,0.8)';

const NQ = { night: '#22041F', magenta: '#DA0081', magentaDeep: '#B8006B', pink: '#F04DA6' };
const BC = { yellow: '#FDDA24', ink: '#1B1B1B', violet: '#8459A6', green: '#0E9C72', orange: '#EC7A39', pink: '#F2B3CF', sky: '#59BFE3', black: '#1C1C1E' };
const NU = { purple: '#820AD1', night: '#2D0A45', lilac: '#C98BF0', pink: '#F7A8D8', white: '#F4EAFB' };
const DV = { red: '#D7141E', redDeep: '#A50E16', roof: '#7A0A10', paper: '#F6F2EE', ink: '#2A1A1A', hill: '#F3CFCF', hill2: '#EBB4B4' };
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
  road: '#1F3A68',
  sea: '#0F4C5C',
  foam: 'rgba(200,240,236,0.7)',
};

// ── Diseños ──────────────────────────────────────────────────────────────

export const cardArts = {
  // ── Nequi: noche berenjena con dibujo en magenta.
  'nequi-vueltiao': {
    label: 'Nequi · Vueltiao',
    background: () => NQ.night,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h, size }) => {
      const s = h / 196;
      // La trenza del sombrero vueltiao cruza la tarjeta entre el nombre y el saldo.
      const top = size === 'full' ? 76 * s : h * 0.3;
      const band = 22 * s;
      return (
        <>
          <View style={{ position: 'absolute', left: 0, right: 0, top: top - 6 * s, height: 1.5, backgroundColor: NQ.pink }} />
          <Vueltiao top={top} h={band} s={s} a={NQ.magenta} b={NQ.magentaDeep} />
          <View style={{ position: 'absolute', left: 0, right: 0, top: top + band + 5 * s, height: 1.5, backgroundColor: NQ.pink }} />
          <Block at={{ right: 22 * s, bottom: 22 * s }} w={18 * s} h={18 * s} radius={4 * s} color={NQ.magenta} />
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
      // Montañas de Medellín con luces y el cable con tres cabinas.
      const cx = 150 * s;
      const cy = 760 * s;
      const R = 680 * s;
      const cabin = (deg: number) => {
        const t = (deg * Math.PI) / 180;
        const right = cx - R * Math.sin(t);
        const top = cy - R * Math.cos(t);
        return (
          <View key={deg} style={{ position: 'absolute', right: right - 14 * s, top, alignItems: 'center' }}>
            <View style={{ width: 1.5, height: 9 * s, backgroundColor: NQ.pink }} />
            <View style={{ width: 28 * s, height: 22 * s, borderRadius: 6 * s, backgroundColor: NQ.magenta, padding: 3 * s, flexDirection: 'row', gap: 2 * s }}>
              <View style={{ flex: 1, borderRadius: 2 * s, backgroundColor: NQ.night }} />
              <View style={{ flex: 1, borderRadius: 2 * s, backgroundColor: NQ.night }} />
            </View>
          </View>
        );
      };
      const lights = [
        [40, 30], [62, 42], [88, 26], [112, 48], [136, 34], [30, 54], [74, 60], [150, 58], [100, 70],
      ];
      return (
        <>
          <View style={{ position: 'absolute', right: -60 * s, bottom: -190 * s, width: 300 * s, height: 300 * s, borderRadius: 150 * s, backgroundColor: 'rgba(184,0,107,0.35)' }} />
          <View style={{ position: 'absolute', right: 90 * s, bottom: -220 * s, width: 300 * s, height: 300 * s, borderRadius: 150 * s, backgroundColor: 'rgba(184,0,107,0.22)' }} />
          {lights.map(([x, y]) => (
            <View key={`${x}-${y}`} style={{ position: 'absolute', right: x * s, bottom: y * s, width: 3 * s, height: 3 * s, borderRadius: 2 * s, backgroundColor: NQ.pink }} />
          ))}
          <Ring at={{ right: cx, top: cy }} r={R} w={1.5} color={NQ.magenta} />
          {cabin(12)}
          {cabin(-3)}
          {cabin(-16)}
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

  // ── Nu: morado, con tejido wayuu y petroglifos.
  'nu-wayuu': {
    label: 'Nu · Mochila wayuu',
    background: () => NU.purple,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h, size }) => {
      const s = h / 196;
      const d = 16 * s;
      const rows = size === 'full' ? 3 : 2;
      const colors = [NU.white, NU.pink, NU.lilac];
      return (
        <>
          {Array.from({ length: rows }, (_, r) =>
            Array.from({ length: 9 }, (_, i) => (
              <Diamond
                key={`${r}-${i}`}
                right={14 * s + i * d * 1.5 + (r % 2) * d * 0.75}
                bottom={18 * s + r * d * 1.1}
                size={d}
                color={(i + r) % 3 === 0 ? 'transparent' : colors[(i + r) % colors.length]}
                border={(i + r) % 3 === 0 ? NU.white : undefined}
              />
            )),
          )}
        </>
      );
    },
  },
  'nu-petroglifos': {
    label: 'Nu · Petroglifos',
    background: () => NU.night,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      const dots = Array.from({ length: 18 }, (_, i) => [24 + (i % 6) * 14, 18 + Math.floor(i / 6) * 14]);
      return (
        <>
          <Spiral right={80 * s} bottom={70 * s} s={s} color={NU.lilac} />
          <Spiral right={150 * s} bottom={36 * s} s={s * 0.7} color={NU.pink} turns={4} />
          {dots.map(([x, y]) => (
            <View key={`${x}-${y}`} style={{ position: 'absolute', right: x * s, bottom: y * s, width: 3.5 * s, height: 3.5 * s, borderRadius: 2 * s, backgroundColor: 'rgba(201,139,240,0.7)' }} />
          ))}
        </>
      );
    },
  },

  // ── Davivienda: rojo y blanco, con casas de pueblo.
  'davivienda-pueblo': {
    label: 'Davivienda · Pueblo',
    background: () => DV.red,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <View style={{ position: 'absolute', right: 0, left: '45%', bottom: 18 * s, height: 1.5, backgroundColor: 'rgba(255,255,255,0.7)' }} />
          <House right={18 * s} bottom={19 * s} w={40 * s} h={36 * s} s={s} wall="#FFFFFF" roof={DV.roof} detail={DV.redDeep} />
          <House right={68 * s} bottom={19 * s} w={34 * s} h={44 * s} s={s} wall="#FBE7E7" roof={DV.roof} detail={DV.redDeep} />
          <House right={112 * s} bottom={19 * s} w={40 * s} h={32 * s} s={s} wall="#FFFFFF" roof={DV.roof} detail={DV.redDeep} />
        </>
      );
    },
  },
  'davivienda-colinas': {
    label: 'Davivienda · Colinas',
    background: () => DV.paper,
    fg: DV.ink,
    fgMuted: 'rgba(42,26,26,0.72)',
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <View style={{ position: 'absolute', right: -80 * s, bottom: -200 * s, width: 320 * s, height: 280 * s, borderRadius: 160 * s, backgroundColor: DV.hill }} />
          <View style={{ position: 'absolute', right: 110 * s, bottom: -230 * s, width: 300 * s, height: 280 * s, borderRadius: 150 * s, backgroundColor: DV.hill2 }} />
          <House right={40 * s} bottom={70 * s} w={30 * s} h={26 * s} s={s} wall={DV.red} roof={DV.roof} detail="#FFFFFF" />
          <House right={80 * s} bottom={58 * s} w={26 * s} h={22 * s} s={s} wall={DV.red} roof={DV.roof} detail="#FFFFFF" />
          <House right={14 * s} bottom={44 * s} w={24 * s} h={20 * s} s={s} wall={DV.redDeep} roof={DV.roof} detail="#FFFFFF" />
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

  'efectivo-chiva': {
    label: 'Efectivo · Chiva',
    background: () => EF.road,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <View style={{ position: 'absolute', right: 0, left: '40%', bottom: 14 * s, height: 2, backgroundColor: 'rgba(242,193,78,0.6)' }} />
          <Chiva right={16 * s} bottom={16 * s} s={s} />
        </>
      );
    },
  },
  'efectivo-pacifico': {
    label: 'Efectivo · Pacífico',
    background: () => EF.sea,
    fg: WHITE,
    fgMuted: WHITE_MUTED,
    Art: ({ h }) => {
      const s = h / 196;
      return (
        <>
          <View style={{ position: 'absolute', right: 40 * s, top: 54 * s, width: 34 * s, height: 34 * s, borderRadius: 17 * s, backgroundColor: 'rgba(242,193,78,0.85)' }} />
          <View style={{ position: 'absolute', left: '42%', right: 0, bottom: 0, height: 96 * s }}>
            <Waves bottom={60 * s} r={14 * s} s={s} color={EF.foam} />
            <Waves bottom={36 * s} r={14 * s} s={s} color="rgba(200,240,236,0.5)" offset={14 * s} />
            <Waves bottom={12 * s} r={14 * s} s={s} color="rgba(200,240,236,0.35)" />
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
  { family: 'Nequi', keys: ['nequi-vueltiao', 'nequi-cable'] },
  { family: 'Bancolombia', keys: ['bancolombia-arcos', 'bancolombia-noche'] },
  { family: 'Nu', keys: ['nu-wayuu', 'nu-petroglifos'] },
  { family: 'Davivienda', keys: ['davivienda-pueblo', 'davivienda-colinas'] },
  { family: 'Efectivo', keys: ['efectivo-cocora', 'efectivo-chiva', 'efectivo-pacifico', 'efectivo-cano', 'efectivo-arriero'] },
  { family: 'Otras cuentas', keys: ['generico'] },
];
