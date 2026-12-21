import { useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/design/components/Buttons';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { fontFamily, radius, space, typeScale } from '@/design/tokens';
import { useKeyboardOverlap } from '@/design/useKeyboardOverlap';
import { formatCOPDigits } from '@/domain/money';

const MAX_DIGITS = 12;

type Props = {
  visible: boolean;
  title: string;
  hint?: string;
  actionLabel: string;
  /** Tope opcional (por ejemplo, no retirar más de lo ahorrado). */
  max?: number;
  onSave: (pesos: number, note: string) => void;
  onClose: () => void;
};

/** Hoja pequeña para escribir un monto en pesos y una nota opcional. */
export function AmountSheet({ visible, title, hint, actionLabel, max, onSave, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const { overlap } = useKeyboardOverlap(rootRef);
  const [digits, setDigits] = useState('');
  const [note, setNote] = useState('');
  const [wasVisible, setWasVisible] = useState(visible);

  // Al abrir, los campos arrancan vacíos.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) {
      setDigits('');
      setNote('');
    }
  }

  const amount = digits ? Number(digits) : 0;
  const tooMuch = max !== undefined && amount > max;
  const canSave = amount > 0 && !tooMuch;
  const save = () => {
    if (!canSave) return;
    onSave(amount, note);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View ref={rootRef} style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
        />
        <View
          style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + space.md, marginBottom: overlap }]}
        >
          <View style={[styles.grabber, { backgroundColor: colors.hairline }]} />
          <Text variant="title" accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <View style={[styles.box, { backgroundColor: colors.ground, borderColor: colors.hairline }]}>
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
                accessibilityLabel={`${title}, monto en pesos`}
                maxFontSizeMultiplier={1.2}
                style={[styles.amountInput, { color: colors.ink }]}
              />
            </View>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Nota (opcional)"
              placeholderTextColor={colors.inkMuted}
              maxLength={300}
              accessibilityLabel="Nota"
              returnKeyType="done"
              onSubmitEditing={save}
              style={[styles.note, { color: colors.ink, borderTopColor: colors.hairline }]}
            />
          </View>
          {tooMuch ? (
            <Text variant="caption" tone="error">
              No puedes retirar más de lo que llevas ahorrado.
            </Text>
          ) : hint ? (
            <Text variant="caption" tone="muted">
              {hint}
            </Text>
          ) : null}
          <PrimaryButton label={actionLabel} onPress={save} disabled={!canSave} />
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
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    gap: space.md,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2 },
  title: { paddingHorizontal: space.xs },
  box: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: space.lg, paddingTop: space.sm },
  amountLine: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  amountInput: {
    flex: 1,
    fontFamily: fontFamily.extrabold,
    fontSize: typeScale.amount.fontSize + 6,
    letterSpacing: typeScale.amount.letterSpacing,
    fontVariant: ['tabular-nums'],
    paddingVertical: space.xs,
  },
  note: {
    fontFamily: fontFamily.medium,
    fontSize: typeScale.body.fontSize,
    paddingVertical: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
