import { StyleSheet, View, type ViewStyle } from 'react-native';

import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';

import { cardArts, defaultArtFor, type CardArtKey } from '../cardArt';
import { useTheme } from '../theme';
import { radius, space, type AccountInk } from '../tokens';
import { Text } from './Text';

type AccountCardProps = {
  name: string;
  kind: string;
  balance: number;
  ink: AccountInk;
  /**
   * `compact`: tarjeta cuadrada de la fila del Inicio.
   * `stacked`: tarjeta baja de la pila del Inicio; nombre y saldo en la línea que asoma.
   * `full`: tarjeta grande de la Billetera.
   */
  size?: 'compact' | 'stacked' | 'full';
  /** Montos ocultos (el ojito). */
  hidden?: boolean;
  /** Diseño de la tarjeta (ver `cardArts`). Sin diseño: el de su banco por el nombre, o la tinta. */
  art?: CardArtKey;
  style?: ViewStyle;
};

/** Tarjeta de cuenta: su diseño (o su tinta) con nombre, tipo y saldo encima. */
export function AccountCard({
  name,
  kind,
  balance,
  ink,
  size = 'compact',
  hidden = false,
  art,
  style,
}: AccountCardProps) {
  const amount = hidden ? HIDDEN_AMOUNT : formatCOP(balance);
  const { scheme } = useTheme();
  const design = cardArts[art ?? defaultArtFor(name)] ?? cardArts.generico;
  const color = design.background(ink);
  const fg = design.fg;
  const muted = { color: design.fgMuted };
  const full = size === 'full';
  const Art = design.Art;

  if (size === 'stacked') {
    return (
      <View
        style={[styles.stacked, { backgroundColor: color }, scheme === 'dark' && styles.darkEdge, style]}
      >
        <View pointerEvents="none" style={styles.stackedArtZone}>
          <Art h={STACKED_ART_HEIGHT} size="stacked" ink={ink} />
        </View>
        <View style={styles.stackedHead}>
          <Text variant="body" weight="bold" color={fg} numberOfLines={1} style={styles.shrink}>
            {name}
          </Text>
          <Text variant="body" weight="extrabold" color={fg} tabular numberOfLines={1}>
            {amount}
          </Text>
        </View>
        <Text variant="caption" color={fg} style={muted} numberOfLines={1}>
          {kind}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        full ? styles.full : styles.compact,
        { backgroundColor: color },
        scheme === 'dark' && styles.darkEdge,
        style,
      ]}
    >
      {full ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Art h={FULL_CARD_HEIGHT} size="full" ink={ink} />
        </View>
      ) : (
        <View pointerEvents="none" style={styles.compactArtZone}>
          <Art h={COMPACT_ART_HEIGHT} size="compact" ink={ink} />
        </View>
      )}

      <View style={styles.head}>
        <Text
          variant={full ? 'heading' : 'label'}
          color={fg}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {name}
        </Text>
        {full ? (
          <Text variant="caption" color={fg} style={muted} numberOfLines={1}>
            {kind}
          </Text>
        ) : null}
      </View>

      <View>
        {full ? (
          <Text variant="caption" color={fg} style={muted}>
            Saldo
          </Text>
        ) : null}
        <Text
          variant={full ? 'amount' : 'body'}
          weight="extrabold"
          color={fg}
          tabular
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {amount}
        </Text>
      </View>
    </View>
  );
}

/** Altos de las tarjetas de pila; la pila los usa para calcular los asomos. */
export const FULL_CARD_HEIGHT = 196;
export const STACKED_CARD_HEIGHT = 96;
const COMPACT_CARD_HEIGHT = 104;

/**
 * Zonas del dibujo en los tamaños pequeños: dejan libre la línea de nombre y
 * saldo (la que asoma en la pila) y el texto de abajo.
 */
const STACKED_TEXT_ROW = 44;
const STACKED_ART_HEIGHT = STACKED_CARD_HEIGHT - STACKED_TEXT_ROW;
const COMPACT_ART_TOP = 30;
const COMPACT_ART_BOTTOM = 34;
const COMPACT_ART_HEIGHT = COMPACT_CARD_HEIGHT - COMPACT_ART_TOP - COMPACT_ART_BOTTOM;

const styles = StyleSheet.create({
  compact: {
    flex: 1,
    minHeight: COMPACT_CARD_HEIGHT,
    borderRadius: radius.lg,
    padding: space.md,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  full: {
    height: FULL_CARD_HEIGHT,
    borderRadius: radius.xxl,
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
    paddingBottom: space.xl,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  stacked: {
    height: STACKED_CARD_HEIGHT,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingTop: space.sm + 2,
    paddingBottom: space.md,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  stackedArtZone: {
    position: 'absolute',
    top: STACKED_TEXT_ROW,
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  compactArtZone: {
    position: 'absolute',
    top: COMPACT_ART_TOP,
    bottom: COMPACT_ART_BOTTOM,
    left: 0,
    right: 0,
    overflow: 'hidden',
  },
  stackedHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  shrink: { flex: 1 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.sm },
  darkEdge: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)' },
});
