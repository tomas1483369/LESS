import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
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

type SnackbarProps = {
  /** Línea principal («Gasto registrado»). */
  title: string;
  /** Detalle opcional («$ 15.000 · Comida»). */
  message?: string;
  icon?: IconName;
  /** Color del ícono (por defecto, el del texto). */
  iconColor?: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  bottom: number;
  durationMs?: number;
};

/**
 * Aviso breve con acción opcional («Deshacer»). Entra con un resorte suave, muestra con una
 * línea fina cuánto tiempo queda para la acción y se va solo.
 */
export function Snackbar({
  title,
  message,
  icon = 'check',
  iconColor,
  actionLabel,
  onAction,
  onDismiss,
  bottom,
  durationMs = 3000,
}: SnackbarProps) {
  const { colors } = useTheme();
  const remaining = useSharedValue(1);
  // Con lector de pantalla, más tiempo para escuchar el aviso y llegar a «Deshacer».
  const [screenReader, setScreenReader] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setScreenReader);
  }, []);
  const visibleMs = screenReader ? Math.max(durationMs, 8000) : durationMs;

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message ? `${title}. ${message}` : title);
    remaining.value = withTiming(0, {
      duration: visibleMs,
      easing: Easing.linear,
      reduceMotion: ReduceMotion.System,
    });
    const t = setTimeout(onDismiss, visibleMs);
    return () => clearTimeout(t);
  }, [title, message, onDismiss, visibleMs, remaining]);

  const progress = useAnimatedStyle(() => ({ transform: [{ scaleX: remaining.value }] }));

  return (
    <Animated.View
      entering={FadeInDown.springify()
        .damping(motion.spring.damping)
        .stiffness(motion.spring.stiffness)
        .mass(motion.spring.mass)
        .reduceMotion(ReduceMotion.System)}
      exiting={FadeOutDown.duration(motion.fast).reduceMotion(ReduceMotion.System)}
      style={[styles.bar, { bottom, backgroundColor: colors.action }]}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.row}>
        <View style={[styles.badge, { backgroundColor: 'rgba(255,255,255,0.14)' }]}>
          <Icon name={icon} size={16} color={iconColor ?? colors.onAction} />
        </View>
        <View style={styles.text}>
          <Text variant="label" weight="bold" color={colors.onAction} numberOfLines={1}>
            {title}
          </Text>
          {message ? (
            <Text variant="caption" color={colors.onAction} style={styles.dim} numberOfLines={1} tabular>
              {message}
            </Text>
          ) : null}
        </View>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            accessibilityRole="button"
            hitSlop={8}
            style={({ pressed }) => [
              styles.action,
              { borderColor: 'rgba(255,255,255,0.35)' },
              pressed && styles.pressed,
            ]}
          >
            <Text variant="label" weight="bold" color={colors.onAction}>
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: colors.onAction }, progress]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    borderRadius: radius.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 60,
    paddingLeft: space.md,
    paddingRight: space.sm,
    paddingVertical: space.sm,
  },
  badge: { width: 32, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 1 },
  dim: { opacity: 0.75 },
  action: {
    minHeight: 40,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  track: { height: 3, backgroundColor: 'rgba(255,255,255,0.12)' },
  fill: { height: 3, width: '100%', transformOrigin: 'left', opacity: 0.55 },
});
