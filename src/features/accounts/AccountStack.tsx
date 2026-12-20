import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AccountCard, FULL_CARD_HEIGHT } from '@/design/components/AccountCard';
import { Text } from '@/design/components/Text';
import { motion, space } from '@/design/tokens';
import { formatCOP } from '@/domain/money';
import type { Account } from '@/features/demo/store';

/** Cuánto asoma cada tarjeta de atrás: deja ver su nombre. */
const PEEK = 58;
/** Arrastre hacia abajo que manda la tarjeta del frente al fondo. */
const SEND_BACK_DISTANCE = 72;

const spring = { ...motion.spring, reduceMotion: ReduceMotion.System };

type Props = {
  accounts: Account[];
  balanceOf: (id: string) => number;
};

/**
 * Pila de cuentas tipo billetera: las de atrás asoman su nombre; la del frente
 * se ve completa. Tocar una tarjeta de atrás la trae al frente; deslizar la del
 * frente hacia abajo la manda al fondo.
 */
export function AccountStack({ accounts, balanceOf }: Props) {
  const [order, setOrder] = useState(() => accounts.map((a) => a.id));
  const height = (order.length - 1) * PEEK + FULL_CARD_HEIGHT;

  const bringToFront = (id: string) => setOrder((prev) => [...prev.filter((x) => x !== id), id]);
  const sendToBack = (id: string) => setOrder((prev) => [id, ...prev.filter((x) => x !== id)]);

  return (
    <View>
      <View style={{ height }}>
        {accounts.map((account) => {
          const position = order.indexOf(account.id);
          return (
            <StackCard
              key={account.id}
              account={account}
              balance={balanceOf(account.id)}
              position={position}
              isFront={position === order.length - 1}
              onBringToFront={() => bringToFront(account.id)}
              onSendToBack={() => sendToBack(account.id)}
            />
          );
        })}
      </View>
      <Text variant="caption" tone="muted" align="center" style={styles.hint}>
        Toca una tarjeta para verla · desliza hacia abajo para cambiarla
      </Text>
    </View>
  );
}

type StackCardProps = {
  account: Account;
  balance: number;
  position: number;
  isFront: boolean;
  onBringToFront: () => void;
  onSendToBack: () => void;
};

function StackCard({ account, balance, position, isFront, onBringToFront, onSendToBack }: StackCardProps) {
  const top = useSharedValue(position * PEEK);
  const drag = useSharedValue(0);

  useEffect(() => {
    top.value = withSpring(position * PEEK, spring);
  }, [position, top]);

  const pan = usePanGesture({
    enabled: isFront,
    activeOffsetY: 8,
    failOffsetX: [-16, 16],
    onUpdate: (e) => {
      'worklet';
      drag.value = Math.max(0, e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY > SEND_BACK_DISTANCE || e.velocityY > 900) {
        scheduleOnRN(onSendToBack);
      }
      drag.value = withSpring(0, spring);
    },
  });

  const animated = useAnimatedStyle(() => ({
    transform: [{ translateY: top.value + drag.value * 0.6 }],
  }));

  const label = `${account.name}, ${account.kind}, saldo ${formatCOP(balance)}`;

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.slot, { zIndex: position }, animated]}>
        <Pressable
          onPress={isFront ? undefined : onBringToFront}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint={isFront ? undefined : 'Trae esta cuenta al frente'}
          accessibilityActions={isFront ? [{ name: 'activate', label: 'Mandar al fondo' }] : undefined}
          onAccessibilityAction={isFront ? onSendToBack : undefined}
        >
          <AccountCard
            name={account.name}
            kind={account.kind}
            balance={balance}
            ink={account.ink}
            size="full"
          />
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  slot: { position: 'absolute', left: 0, right: 0, top: 0 },
  hint: { marginTop: space.md },
});
