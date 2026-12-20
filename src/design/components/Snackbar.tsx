import { useEffect } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from 'react-native-reanimated';

import { useTheme } from '../theme';
import { radius, space } from '../tokens';
import { Text } from './Text';

type SnackbarProps = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  bottom: number;
  durationMs?: number;
};

/** Aviso breve con acción opcional («Deshacer»). Se va solo. */
export function Snackbar({
  message,
  actionLabel,
  onAction,
  onDismiss,
  bottom,
  durationMs = 5000,
}: SnackbarProps) {
  const { colors } = useTheme();

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message);
    const t = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(t);
  }, [message, onDismiss, durationMs]);

  return (
    <Animated.View
      entering={FadeInDown.duration(200).reduceMotion(ReduceMotion.System)}
      exiting={FadeOutDown.duration(150).reduceMotion(ReduceMotion.System)}
      style={[styles.bar, { bottom, backgroundColor: colors.action }]}
      accessibilityLiveRegion="polite"
    >
      <Text variant="label" color={colors.onAction} style={styles.msg} numberOfLines={2}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          hitSlop={8}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
        >
          <Text variant="label" weight="bold" color={colors.onAction} style={styles.underline}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    minHeight: 52,
    borderRadius: radius.lg,
    paddingLeft: space.lg,
    paddingRight: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  msg: { flex: 1 },
  action: { minHeight: 44, paddingHorizontal: space.md, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
});
