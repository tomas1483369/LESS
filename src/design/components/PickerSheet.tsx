import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../theme';
import { radius, space } from '../tokens';
import { Icon } from './Icon';
import { Text } from './Text';

export type PickerItem = {
  id: string;
  label: string;
  detail?: string;
  /** Lo que va a la izquierda: el círculo de la categoría o la tinta de la cuenta. */
  leading: ReactNode;
};

type Props = {
  visible: boolean;
  title: string;
  items: PickerItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onClose: () => void;
  /** Una opción que no cierra la hoja al tocarla (p. ej. «Otra categoría»). */
  keepOpenFor?: string;
};

/** Hoja inferior con una lista de opciones grandes; una fila por opción. */
export function PickerSheet({ visible, title, items, selectedId, onSelect, onClose, keepOpenFor }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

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
          accessibilityLabel="Cerrar"
        />
        <View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + space.md }]}>
          <View style={[styles.grabber, { backgroundColor: colors.hairline }]} />
          <Text variant="title" accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <ScrollView>
            {items.map((item) => {
              const selected = item.id === selectedId;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    onSelect(item.id);
                    if (item.id !== keepOpenFor) onClose();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  android_ripple={{ color: colors.hairline }}
                  style={({ pressed }) => [
                    styles.row,
                    { borderBottomColor: colors.hairline },
                    pressed && { backgroundColor: colors.surfaceRaised },
                  ]}
                >
                  {item.leading}
                  <View style={styles.text}>
                    <Text variant="body">{item.label}</Text>
                    {item.detail ? (
                      <Text variant="caption" tone="muted">
                        {item.detail}
                      </Text>
                    ) : null}
                  </View>
                  {selected ? <Icon name="check" size={20} /> : <Icon name="chevron-right" size={20} color={colors.inkMuted} />}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '85%',
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: space.md },
  title: { paddingHorizontal: space.xs, marginBottom: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    minHeight: 64,
    paddingHorizontal: space.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 2 },
});
