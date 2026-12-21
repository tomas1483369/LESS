import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton, TextButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { type IconName } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { fontFamily, radius, space, typeScale, type CategoryTone } from '@/design/tokens';
import { useKeyboardOverlap } from '@/design/useKeyboardOverlap';
import { monthLong } from '@/domain/dates';
import { formatCOPDigits } from '@/domain/money';

const MAX_DIGITS = 12;

type Props = {
  /** Categoría a editar; null = cerrado. */
  category: { id: string; name: string; icon: IconName; tone: CategoryTone; limit: number | null } | null;
  /** Mes desde el que rige el cambio (el actual). */
  month: number;
  onSave: (categoryId: string, pesos: number | null) => void;
  onClose: () => void;
};

/** Hoja pequeña para poner, cambiar o quitar el límite mensual de una categoría (decisión 0023). */
export function LimitEditor({ category, month, onSave, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const { overlap } = useKeyboardOverlap(rootRef);
  const [digits, setDigits] = useState('');
  const [shownFor, setShownFor] = useState<string | null>(null);

  // Al abrir con otra categoría, el campo arranca con su límite actual.
  if (category && shownFor !== category.id) {
    setShownFor(category.id);
    setDigits(category.limit ? String(category.limit) : '');
  }
  if (!category && shownFor !== null) setShownFor(null);

  const amount = digits ? Number(digits) : 0;
  const save = () => {
    if (!category || amount <= 0) return;
    onSave(category.id, amount);
    onClose();
  };

  return (
    <Modal visible={category !== null} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View ref={rootRef} style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
        />
        {category ? (
          <View
            style={[
              styles.sheet,
              { backgroundColor: colors.surface, paddingBottom: insets.bottom + space.md, marginBottom: overlap },
            ]}
          >
            <View style={[styles.grabber, { backgroundColor: colors.hairline }]} />
            <View style={styles.head}>
              <CategoryBadge icon={category.icon} tone={category.tone} size={36} />
              <Text variant="title" accessibilityRole="header" numberOfLines={1} style={styles.flex}>
                {category.name}
              </Text>
            </View>
            <View style={[styles.box, { backgroundColor: colors.ground, borderColor: colors.hairline }]}>
              <Text variant="caption" tone="muted">
                Límite al mes
              </Text>
              <View style={styles.amountLine}>
                <Text variant="title" tone="muted">
                  $
                </Text>
                <TextInput
                  value={digits ? formatCOPDigits(amount) : ''}
                  onChangeText={(t) => setDigits(t.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS))}
                  placeholder="0"
                  placeholderTextColor={colors.inkMuted}
                  keyboardType="number-pad"
                  autoFocus
                  accessibilityLabel={`Límite mensual de ${category.name} en pesos`}
                  maxFontSizeMultiplier={1.2}
                  returnKeyType="done"
                  onSubmitEditing={save}
                  style={[styles.amountInput, { color: colors.ink }]}
                />
              </View>
              <Text variant="caption" tone="muted">
                Rige desde {monthLong(month)} y se repite cada mes. Los meses anteriores no cambian.
              </Text>
            </View>
            <PrimaryButton label="Guardar límite" onPress={save} disabled={amount <= 0} />
            {category.limit !== null ? (
              <View style={styles.remove}>
                <TextButton
                  label="Quitar límite"
                  onPress={() => {
                    onSave(category.id, null);
                    onClose();
                  }}
                />
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  flex: { flex: 1 },
  sheet: {
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    gap: space.md,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2 },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.xs },
  box: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space.lg, gap: space.xxs },
  amountLine: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  amountInput: {
    flex: 1,
    fontFamily: fontFamily.extrabold,
    fontSize: typeScale.amount.fontSize + 6,
    letterSpacing: typeScale.amount.letterSpacing,
    fontVariant: ['tabular-nums'],
    paddingVertical: space.xs,
  },
  remove: { alignItems: 'center' },
});
