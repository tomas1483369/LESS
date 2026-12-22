import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';

import { defaultStripArtFor, defaultWalletArtFor, stripArts, walletArts, type StripArtKey, type WalletArtKey } from '../cardArt';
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
  /** Diseño en la Billetera (`full` y `compact`). Sin diseño: el de su banco por el nombre, o la tinta. */
  art?: WalletArtKey;
  /** Diseño en la pila del Inicio (`stacked`), elegido aparte (decisión 0031). */
  strip?: StripArtKey;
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
  strip,
  style,
}: AccountCardProps) {
  const amount = hidden ? HIDDEN_AMOUNT : formatCOP(balance);
  const { scheme } = useTheme();
  const design =
    size === 'stacked'
      ? (stripArts[strip ?? defaultStripArtFor(name)] ?? stripArts.generico)
      : (walletArts[art ?? defaultWalletArtFor(name)] ?? walletArts.generico);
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
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Art h={STACKED_CARD_HEIGHT} size="stacked" ink={ink} />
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
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Art h={COMPACT_CARD_HEIGHT} size="compact" ink={ink} />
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

      {full ? <CardChip tone={design.chip} wave={fg} /> : null}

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

/** Chip y símbolo de pago sin contacto, como en una tarjeta real (genéricos, de ninguna marca). */
function CardChip({ tone, wave }: { tone: 'gold' | 'silver'; wave: string }) {
  const [a, b, c, line] = tone === 'silver' ? ['#F4F4F4', '#A9A9A9', '#DADADA', '#7A7A7A'] : ['#F3DE9A', '#C9A24A', '#E8CD7E', '#9C7A2E'];
  return (
    <Svg width={70} height={30} viewBox="0 0 70 30" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id="chip" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={a} />
          <Stop offset="0.5" stopColor={b} />
          <Stop offset="1" stopColor={c} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={40} height={30} rx={6} fill="url(#chip)" />
      <Path
        d="M0 10.8 H12.8 M0 19.2 H12.8 M40 10.8 H27.2 M40 19.2 H27.2 M12.8 0 V30 M27.2 0 V30 M12.8 15 H27.2"
        stroke={line}
        strokeWidth={1.1}
        opacity={0.7}
      />
      <Path
        d="M56.8 12.2 A4 4 0 0 1 56.8 17.8 M59.7 9.3 A8 8 0 0 1 59.7 20.7 M62.5 6.5 A12 12 0 0 1 62.5 23.5"
        stroke={wave}
        strokeWidth={1.8}
        strokeLinecap="round"
        fill="none"
        opacity={0.85}
      />
    </Svg>
  );
}

/** Altos de las tarjetas de pila; la pila los usa para calcular los asomos. */
export const FULL_CARD_HEIGHT = 196;
export const STACKED_CARD_HEIGHT = 96;
const COMPACT_CARD_HEIGHT = 104;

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
  stackedHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  shrink: { flex: 1 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.sm },
  darkEdge: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)' },
});
