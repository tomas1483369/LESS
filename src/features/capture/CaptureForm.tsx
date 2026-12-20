import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { Icon } from '@/design/components/Icon';
import { PickerSheet } from '@/design/components/PickerSheet';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { accountInks, fontFamily, radius, space, touchTarget, typeScale } from '@/design/tokens';
import { formatCOPDigits } from '@/domain/money';
import { localISODate, useDemoStore } from '@/features/demo/store';

export type MovementType = 'expense' | 'income';

const MAX_DIGITS = 10;

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** «1:43 p. m.». */
function timeLabel(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h < 12 ? 'a. m.' : 'p. m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/**
 * Formulario de registro. Llega con el tipo fijo (gasto o ingreso) y la categoría
 * elegida en la lista o en un atajo. Orden: categoría · valor, COP y pagado ·
 * día y hora · nombre · «Más» con la nota. Fecha, hora y moneda se ponen solas.
 */
export function CaptureForm({ type }: { type: MovementType }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { accounts, categories, addMovement } = useDemoStore();
  const params = useLocalSearchParams<{ categoria?: string }>();

  const typeCategories = categories.filter((c) => c.type === type);
  const [categoryId, setCategoryId] = useState(
    typeCategories.some((c) => c.id === params.categoria) ? params.categoria! : (typeCategories[0]?.id ?? ''),
  );
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [digits, setDigits] = useState('');
  const [paid, setPaid] = useState(true);
  const [day, setDay] = useState<'hoy' | 'ayer'>('hoy');
  const [time] = useState(nowTime);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const [sheet, setSheet] = useState<'category' | 'account' | null>(null);

  const category = typeCategories.find((c) => c.id === categoryId);
  const account = accounts.find((a) => a.id === accountId);
  const amount = Number(digits || '0');
  const isExpense = type === 'expense';

  const save = () => {
    if (amount <= 0 || !category) return;
    const date = new Date();
    if (day === 'ayer') date.setDate(date.getDate() - 1);
    addMovement({
      type,
      amount,
      accountId,
      categoryId,
      name: name.trim() || category.name,
      note: note.trim(),
      paid,
      date: localISODate(date),
      time,
    });
    router.back();
  };

  const fieldStyle = { backgroundColor: colors.surface, borderColor: colors.hairline };

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="x" label="Cerrar sin guardar" onPress={() => router.back()} />
        <Text variant="heading" accessibilityRole="header">
          {isExpense ? 'Nuevo gasto' : 'Nuevo ingreso'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {/* Categoría */}
          <Pressable
            onPress={() => setSheet('category')}
            accessibilityRole="button"
            accessibilityLabel={`Categoría: ${category?.name ?? 'sin elegir'}. Cambiar`}
            style={({ pressed }) => [styles.categoryRow, fieldStyle, pressed && styles.pressed]}
          >
            {category ? <CategoryBadge icon={category.icon} tone={category.tone} size={44} /> : null}
            <View style={styles.flex}>
              <Text variant="caption" tone="muted">
                Categoría
              </Text>
              <Text variant="heading">{category?.name ?? 'Elegir'}</Text>
            </View>
            <Text variant="label" tone="muted">
              Cambiar
            </Text>
            <Icon name="chevron-right" size={18} color={colors.inkMuted} />
          </Pressable>

          {/* Valor · COP · Pagado */}
          <View style={styles.amountRow}>
            <View style={[styles.amountField, fieldStyle]}>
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
                accessibilityLabel="Valor en pesos"
                maxFontSizeMultiplier={1.2}
                style={[styles.amountInput, { color: isExpense ? colors.ink : colors.income }]}
              />
              <View style={[styles.currency, { backgroundColor: colors.ground }]}>
                <Text variant="caption" weight="bold">
                  COP
                </Text>
              </View>
            </View>
            <View style={styles.paid}>
              <Text variant="caption" tone="muted">
                {isExpense ? 'Pagado' : 'Recibido'}
              </Text>
              <Switch
                value={paid}
                onValueChange={setPaid}
                accessibilityLabel={isExpense ? 'Pagado' : 'Recibido'}
                trackColor={{ false: colors.hairline, true: colors.income }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Día y hora */}
          <View style={styles.whenRow}>
            <View style={[styles.segment, fieldStyle]}>
              {(['hoy', 'ayer'] as const).map((d) => {
                const on = day === d;
                return (
                  <Pressable
                    key={d}
                    onPress={() => setDay(d)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    style={[styles.segmentItem, on && { backgroundColor: colors.action }]}
                  >
                    <Text variant="label" weight="bold" color={on ? colors.onAction : colors.inkMuted}>
                      {d === 'hoy' ? 'Hoy' : 'Ayer'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.time}>
              <Icon name="clock" size={16} color={colors.inkMuted} />
              <Text variant="label" tone="muted" tabular>
                {timeLabel(time)}
              </Text>
            </View>
          </View>

          {/* Nombre */}
          <Text variant="caption" tone="muted" style={styles.label}>
            Nombre
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={isExpense ? '¿Qué fue? Ej.: almuerzo corrientazo' : '¿De qué fue? Ej.: pago quincena'}
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel="Nombre"
            maxLength={60}
            returnKeyType="done"
            style={[styles.input, fieldStyle, { color: colors.ink }]}
          />

          {/* Cuenta */}
          <Pressable
            onPress={() => setSheet('account')}
            accessibilityRole="button"
            accessibilityLabel={`Cuenta: ${account?.name}. Cambiar`}
            style={({ pressed }) => [styles.accountRow, fieldStyle, pressed && styles.pressed]}
          >
            <Text variant="caption" tone="muted" style={styles.accountLabel}>
              Cuenta
            </Text>
            {account ? <View style={[styles.ink, { backgroundColor: accountInks[account.ink] }]} /> : null}
            <Text variant="body" style={styles.flex}>
              {account?.name}
            </Text>
            <Icon name="chevron-right" size={18} color={colors.inkMuted} />
          </Pressable>

          {/* Más */}
          <Pressable
            onPress={() => setMoreOpen((o) => !o)}
            accessibilityRole="button"
            accessibilityState={{ expanded: moreOpen }}
            style={styles.more}
          >
            <Text variant="label">{moreOpen ? 'Menos' : 'Más'}</Text>
            <Icon name={moreOpen ? 'chevron-up' : 'chevron-down'} size={18} />
          </Pressable>
          {moreOpen ? (
            <>
              <Text variant="caption" tone="muted" style={styles.label}>
                Nota
              </Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Opcional"
                placeholderTextColor={colors.inkMuted}
                accessibilityLabel="Nota"
                multiline
                maxLength={200}
                style={[styles.input, styles.noteInput, fieldStyle, { color: colors.ink }]}
              />
            </>
          ) : null}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
          <PrimaryButton
            label={isExpense ? 'Guardar gasto' : 'Guardar ingreso'}
            onPress={save}
            disabled={amount <= 0}
          />
        </View>
      </KeyboardAvoidingView>

      <PickerSheet
        visible={sheet === 'category'}
        title="Categoría"
        selectedId={categoryId}
        items={typeCategories.map((c) => ({
          id: c.id,
          label: c.name,
          leading: <CategoryBadge icon={c.icon} tone={c.tone} />,
        }))}
        onSelect={setCategoryId}
        onClose={() => setSheet(null)}
      />
      <PickerSheet
        visible={sheet === 'account'}
        title="Cuenta"
        selectedId={accountId}
        items={accounts.map((a) => ({
          id: a.id,
          label: a.name,
          detail: a.kind,
          leading: <View style={[styles.inkLarge, { backgroundColor: accountInks[a.ink] }]} />,
        }))}
        onSelect={setAccountId}
        onClose={() => setSheet(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    minHeight: 48,
  },
  headerSpacer: { width: 40 },
  content: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.xl },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 72,
    paddingHorizontal: space.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  amountRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.md },
  amountField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 72,
    paddingLeft: space.lg,
    paddingRight: space.sm,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  amountInput: {
    flex: 1,
    fontFamily: fontFamily.extrabold,
    fontSize: typeScale.amount.fontSize + 6,
    letterSpacing: typeScale.amount.letterSpacing,
    fontVariant: ['tabular-nums'],
    paddingVertical: 0,
  },
  currency: { borderRadius: radius.sm, paddingHorizontal: space.sm, paddingVertical: space.xs },
  paid: { alignItems: 'center', gap: space.xxs, minWidth: 64 },
  whenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.md,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
  },
  segmentItem: {
    minHeight: 38,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  time: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2, paddingRight: space.xs },
  label: { marginTop: space.lg, marginBottom: space.xs + 2, paddingLeft: space.xs },
  input: {
    minHeight: touchTarget + 4,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space.lg,
    fontFamily: fontFamily.medium,
    fontSize: typeScale.body.fontSize,
  },
  noteInput: { minHeight: 88, paddingTop: space.md, textAlignVertical: 'top' },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: touchTarget + 4,
    marginTop: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  accountLabel: { width: 52 },
  ink: { width: 12, height: 12, borderRadius: 3 },
  inkLarge: { width: 40, height: 26, borderRadius: 6 },
  more: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: space.xs,
    minHeight: touchTarget,
    paddingHorizontal: space.lg,
    marginTop: space.sm,
  },
  footer: { paddingHorizontal: space.lg, paddingTop: space.sm },
});
