import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import { radius, space, touchTarget } from '../tokens';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  /** Acción que borra o no se puede deshacer fácilmente: botón en color de error. */
  destructive?: boolean;
  icon?: IconName;
  onConfirm: () => void;
  onClose: () => void;
};

/**
 * Confirmación en hoja inferior, con el estilo de LESS (reemplaza al `Alert` del sistema).
 * Botones grandes y apilados: la acción arriba, «Cancelar» debajo.
 */
export function ConfirmSheet({
  visible,
  title,
  message,
  confirmLabel,
  destructive = false,
  icon = destructive ? 'trash-2' : 'help-circle',
  onConfirm,
  onClose,
}: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const accent = destructive ? colors.error : colors.action;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cancelar"
        />
        <View
          style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + space.lg }]}
          accessibilityViewIsModal
        >
          <View style={[styles.grabber, { backgroundColor: colors.hairline }]} />
          <View style={[styles.badge, { borderColor: accent }]}>
            <Icon name={icon} size={22} color={accent} />
          </View>
          <Text variant="title" accessibilityRole="header" align="center">
            {title}
          </Text>
          <Text variant="body" tone="muted" align="center" style={styles.message}>
            {message}
          </Text>

          <Pressable
            onPress={() => {
              onClose();
              onConfirm();
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, { backgroundColor: accent }, pressed && styles.pressed]}
          >
            <Text variant="body" weight="bold" color={destructive ? '#FFFFFF' : colors.onAction}>
              {confirmLabel}
            </Text>
          </Pressable>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: colors.ground, borderColor: colors.hairline, borderWidth: StyleSheet.hairlineWidth },
              pressed && styles.pressed,
            ]}
          >
            <Text variant="body" weight="bold">
              Cancelar
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: space.xl,
    paddingTop: space.sm,
    gap: space.sm,
    alignItems: 'stretch',
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: space.sm },
  badge: {
    alignSelf: 'center',
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  message: { marginBottom: space.md, paddingHorizontal: space.sm },
  button: {
    minHeight: touchTarget + 4,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
});
