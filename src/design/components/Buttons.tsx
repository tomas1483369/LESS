import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '../theme';
import { radius, space, touchTarget } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  selected?: boolean;
  style?: ViewStyle;
};

/** Botón de ícono con área de toque de 48 dp y etiqueta accesible obligatoria. */
export function IconButton({ icon, label, onPress, selected, style }: IconButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      hitSlop={4}
      android_ripple={{ color: colors.hairline, borderless: true, radius: 22 }}
      style={({ pressed }) => [
        styles.icon,
        selected && { backgroundColor: colors.selected },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Icon name={icon} size={20} color={selected ? colors.onSelected : colors.ink} />
    </Pressable>
  );
}

type TextButtonProps = { label: string; onPress: () => void };

/** Enlace de sección («Ver todos»). */
export function TextButton({ label, onPress }: TextButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
      style={({ pressed }) => [styles.text, pressed && styles.pressed]}
    >
      <Text variant="label" color={colors.ink} style={styles.underline}>
        {label}
      </Text>
    </Pressable>
  );
}

type CaptureButtonProps = { onPress: () => void; bottom: number };

/** El botón «+» de registrar: siempre a la mano del pulgar. */
export function CaptureButton({ onPress, bottom }: CaptureButtonProps) {
  const { colors } = useTheme();
  return (
    <View pointerEvents="box-none" style={[styles.fabWrap, { bottom }]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Registrar gasto o ingreso"
        android_ripple={{ color: 'rgba(255,255,255,0.18)' }}
        style={({ pressed }) => [
          styles.fab,
          { backgroundColor: colors.action },
          pressed && styles.fabPressed,
        ]}
      >
        <Icon name="plus" size={28} color={colors.onAction} />
      </Pressable>
    </View>
  );
}

type PrimaryButtonProps = { label: string; onPress: () => void; disabled?: boolean };

export function PrimaryButton({ label, onPress, disabled }: PrimaryButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.primary,
        { backgroundColor: disabled ? colors.hairline : colors.action },
        pressed && styles.pressed,
      ]}
    >
      <Text variant="body" weight="bold" color={disabled ? colors.inkMuted : colors.onAction}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { minHeight: 32, justifyContent: 'center' },
  underline: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.6 },
  fabWrap: { position: 'absolute', right: space.xl },
  fab: {
    width: 60,
    height: 60,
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
  primary: {
    minHeight: touchTarget + 4,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
});
