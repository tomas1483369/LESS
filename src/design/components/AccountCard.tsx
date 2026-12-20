import { StyleSheet, View, type ViewStyle } from 'react-native';

import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';

import { useTheme } from '../theme';
import { accountInks, radius, space, type AccountInk } from '../tokens';
import { Guilloche } from './Guilloche';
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
  style?: ViewStyle;
};

/** Tarjeta de cuenta teñida con su tinta, como la denominación de un billete. */
export function AccountCard({
  name,
  kind,
  balance,
  ink,
  size = 'compact',
  hidden = false,
  style,
}: AccountCardProps) {
  const amount = hidden ? HIDDEN_AMOUNT : formatCOP(balance);
  const { scheme } = useTheme();
  const color = accountInks[ink];
  const full = size === 'full';
  const rings = 'rgba(255,255,255,0.16)';

  if (size === 'stacked') {
    return (
      <View
        style={[styles.stacked, { backgroundColor: color }, scheme === 'dark' && styles.darkEdge, style]}
      >
        <Guilloche cx={320} cy={110} rings={14} step={8} color={rings} />
        <View style={styles.stackedHead}>
          <Text variant="body" weight="bold" tone="onInk" numberOfLines={1} style={styles.shrink}>
            {name}
          </Text>
          <Text variant="body" weight="extrabold" tone="onInk" tabular numberOfLines={1}>
            {amount}
          </Text>
        </View>
        <Text variant="caption" tone="onInk" style={styles.dim} numberOfLines={1}>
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
        <>
          <Guilloche cx={300} cy={170} rings={20} step={9} color={rings} />
          <Guilloche cx={40} cy={-20} rings={8} step={10} color={rings} />
        </>
      ) : (
        <Guilloche cx={110} cy={96} rings={9} step={6} color={rings} />
      )}

      <View style={styles.head}>
        <Text
          variant={full ? 'heading' : 'label'}
          tone="onInk"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {name}
        </Text>
        {full ? (
          <Text variant="caption" tone="onInk" style={styles.dim} numberOfLines={1}>
            {kind}
          </Text>
        ) : null}
      </View>

      <View>
        {full ? (
          <Text variant="caption" tone="onInk" style={styles.dim}>
            Saldo
          </Text>
        ) : null}
        <Text
          variant={full ? 'amount' : 'body'}
          weight="extrabold"
          tone="onInk"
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

const styles = StyleSheet.create({
  compact: {
    flex: 1,
    minHeight: 104,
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
  dim: { opacity: 0.82 },
  darkEdge: { borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)' },
});
