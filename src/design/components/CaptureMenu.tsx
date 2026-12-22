import { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  FadeOutDown,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../theme';
import { motion, radius, space } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

export type CaptureKind = 'expense' | 'income' | 'transfer';

type Props = {
  onSelect: (kind: CaptureKind) => void;
  /** Distancia del botón al borde inferior de la pantalla. */
  bottom: number;
};

const FAB = 60;

/**
 * Botón «+» con dos atajos: Gasto (el más cercano al pulgar, el más frecuente)
 * e Ingreso. Tocar fuera, el «×» o Atrás lo cierra.
 */
export function CaptureMenu({ onSelect, bottom }: Props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const turn = useSharedValue(0);

  useEffect(() => {
    turn.value = withTiming(open ? 1 : 0, {
      duration: motion.base,
      reduceMotion: ReduceMotion.System,
    });
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [open, turn]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 45}deg` }] }));

  const choose = (kind: CaptureKind) => {
    setOpen(false);
    onSelect(kind);
  };


  const shortcuts: { kind: CaptureKind; label: string; icon: IconName; color: string }[] = [
    { kind: 'transfer', label: 'Transferencia', icon: 'repeat', color: colors.inkMuted },
    { kind: 'income', label: 'Ingreso', icon: 'arrow-down-left', color: colors.income },
    { kind: 'expense', label: 'Gasto', icon: 'arrow-up-right', color: colors.ink },
  ];

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {open ? (
        <Animated.View
          entering={FadeIn.duration(motion.fast).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(motion.fast).reduceMotion(ReduceMotion.System)}
          style={StyleSheet.absoluteFill}
        >
          <Pressable
            style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
            onPress={() => setOpen(false)}
            accessibilityLabel="Cerrar atajos"
            accessibilityRole="button"
          />
        </Animated.View>
      ) : null}

      {open ? (
        <View pointerEvents="box-none" style={[styles.list, { bottom: bottom + FAB + space.lg }]}>
          {shortcuts.map((s, i) => (
            <Animated.View
              key={s.kind}
              entering={FadeInDown.duration(motion.base)
                .delay((shortcuts.length - 1 - i) * 40)
                .reduceMotion(ReduceMotion.System)}
              exiting={FadeOutDown.duration(motion.fast).reduceMotion(ReduceMotion.System)}
            >
              <Pressable
                onPress={() => choose(s.kind)}
                accessibilityRole="button"
                accessibilityLabel={`Registrar ${s.label.toLowerCase()}`}
                android_ripple={{ color: colors.hairline }}
                style={({ pressed }) => [
                  styles.shortcut,
                  { backgroundColor: colors.surfaceRaised },
                  pressed && styles.pressed,
                ]}
              >
                <Text variant="body" weight="bold">
                  {s.label}
                </Text>
                <View style={[styles.badge, { backgroundColor: colors.ground }]}>
                  <Icon name={s.icon} size={20} color={s.color} />
                </View>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      ) : null}

      <View pointerEvents="box-none" style={[styles.fabWrap, { bottom }]}>
        <Pressable
          onPress={() => setOpen((o) => !o)}
          accessibilityRole="button"
          accessibilityLabel={open ? 'Cerrar atajos' : 'Registrar'}
          accessibilityState={{ expanded: open }}
          android_ripple={{ color: 'rgba(255,255,255,0.18)' }}
          style={({ pressed }) => [
            styles.fab,
            { backgroundColor: colors.action },
            pressed && styles.fabPressed,
          ]}
        >
          <Animated.View style={iconStyle}>
            <Icon name="plus" size={28} color={colors.onAction} />
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { position: 'absolute', right: space.xl, alignItems: 'flex-end', gap: space.md },
  shortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
    paddingLeft: space.xl,
    paddingRight: space.sm,
    borderRadius: radius.pill,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  fabWrap: { position: 'absolute', right: space.xl },
  fab: {
    width: FAB,
    height: FAB,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  fabPressed: { transform: [{ scale: 0.96 }] },
});
