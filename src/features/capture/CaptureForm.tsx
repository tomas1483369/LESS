import { useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGoBack } from '@/features/navigation/useGoBack';
import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { ConfirmSheet } from '@/design/components/ConfirmSheet';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { DatePickerSheet } from '@/design/components/DatePickerSheet';
import { Icon } from '@/design/components/Icon';
import { PickerSheet } from '@/design/components/PickerSheet';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { useKeyboardOverlap } from '@/design/useKeyboardOverlap';
import { accountInks, fontFamily, radius, space, touchTarget, typeScale } from '@/design/tokens';
import { localISODate, monthShort } from '@/domain/dates';
import { balanceAfter } from '@/domain/ledger';
import { formatCOP, formatCOPDigits } from '@/domain/money';
import { useSpendingAlerts } from '@/features/alerts/useSpendingAlerts';
import { useDataStore, type Movement } from '@/features/data/store';
import { hapticSuccess, hapticWarning } from '@/design/haptics';

export type MovementType = 'expense' | 'income';

const MAX_DIGITS = 10;
type Quick = 'hoy' | 'ayer' | 'manana';
const QUICK: { id: Quick; label: string; offset: number }[] = [
  { id: 'hoy', label: 'Hoy', offset: 0 },
  { id: 'ayer', label: 'Ayer', offset: -1 },
  { id: 'manana', label: 'Mañana', offset: 1 },
];

function startOfToday(offset = 0): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
}

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** «1:43 p. m.». */
function timeLabel(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
}

/** «20 dic 2026», el mismo formato corto del Inicio. */
function dateLabel(d: Date): string {
  return `${d.getDate()} ${monthShort(d.getMonth())} ${d.getFullYear()}`;
}

/**
 * Formulario de registro. Llega con el tipo fijo y la categoría elegida.
 * Rejilla: categoría · valor con COP · cuenta y pagado · fecha y atajo de día ·
 * nombre · nota · Guardar, uno tras otro, sin hueco abajo. Fecha, hora y moneda se ponen solas.
 */
/** Fecha local `YYYY-MM-DD` → Date a medianoche local. */
function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Sin `movement`, registra uno nuevo; con `movement`, lo edita (mismo formulario, datos precargados). */
export function CaptureForm({ type, movement }: { type: MovementType; movement?: Movement }) {
  const goBack = useGoBack('/');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { accounts, categories, balanceOf, addMovement, updateMovement, removeMovement } = useDataStore();
  const editing = movement !== undefined;
  const params = useLocalSearchParams<{ categoria?: string }>();

  const typeCategories = categories.filter((c) => c.type === type);
  const [categoryId, setCategoryId] = useState(
    movement?.categoryId ??
      (typeCategories.some((c) => c.id === params.categoria) ? params.categoria! : (typeCategories[0]?.id ?? '')),
  );
  const [accountId, setAccountId] = useState(movement?.accountId ?? accounts[0]?.id ?? '');
  const [digits, setDigits] = useState(movement ? String(movement.amount) : '');
  const [paid, setPaid] = useState(movement?.paid ?? true);
  const [date, setDate] = useState(() => (movement ? fromISODate(movement.date) : startOfToday()));
  const [time] = useState(() => movement?.time ?? nowTime());
  const [name, setName] = useState(movement?.name ?? '');
  const [note, setNote] = useState(movement?.note ?? '');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'category' | 'account' | 'date' | null>(null);
  const [quickOpen, setQuickOpen] = useState(false);
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const { visible: keyboardOpen, overlap: keyboardOverlap } = useKeyboardOverlap(rootRef);

  const category = typeCategories.find((c) => c.id === categoryId);
  const account = accounts.find((a) => a.id === accountId);
  const amount = Number(digits || '0');
  // Aviso (no bloqueo) si lo que se guarda deja la cuenta en negativo (decisión 0019).
  const signedEffect = (t: MovementType, value: number, isPaid: boolean) => (isPaid ? (t === 'income' ? value : -value) : 0);
  const currentAccountBalance = accountId ? balanceOf(accountId) : 0;
  const projected = accountId
    ? balanceAfter(currentAccountBalance, accountId, {
        previous: movement ? { accountId: movement.accountId, delta: signedEffect(movement.type, movement.amount, movement.paid) } : undefined,
        next: { accountId, delta: signedEffect(type, amount, paid) },
      })
    : 0;
  const goesNegative = amount > 0 && projected < 0 && projected < currentAccountBalance;
  const isExpense = type === 'expense';
  const quick = QUICK.find((q) => startOfToday(q.offset).getTime() === date.getTime());

  const checkAlerts = useSpendingAlerts();

  const save = () => {
    if (amount <= 0 || !category || !account) return;
    const data = {
      type,
      amount,
      accountId,
      categoryId,
      name: name.trim() || category.name,
      note: note.trim(),
      paid,
      date: localISODate(date),
      time,
    };
    try {
      if (movement) updateMovement(movement.id, data);
      else {
        // Las alertas se calculan con los datos de antes de guardar más este gasto (decisión 0025)
        // y se envían solo si el gasto se guardó bien.
        const sendAlerts = checkAlerts(data);
        addMovement(data);
        sendAlerts();
      }
    } catch {
      setSaveError('No se pudo guardar. Revisa la cuenta y el valor e intenta de nuevo.');
      return;
    }
    hapticSuccess();
    Keyboard.dismiss();
    goBack();
  };

  const remove = () => {
    if (movement) removeMovement(movement.id);
    hapticWarning();
    Keyboard.dismiss();
    goBack();
  };

  const field = { backgroundColor: colors.surface, borderColor: colors.hairline };
  const saveButton = (
    <View style={styles.saveBlock}>
      {saveError ? (
        <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
          {saveError}
        </Text>
      ) : null}
      {!account ? (
        <Text variant="caption" tone="error">
          Crea una cuenta en Billetera para poder registrar.
        </Text>
      ) : null}
    <PrimaryButton
      label={editing ? 'Guardar cambios' : isExpense ? 'Guardar gasto' : 'Guardar ingreso'}
      onPress={save}
      disabled={amount <= 0 || !account}
    />
    </View>
  );

  return (
    <View
      ref={rootRef}
      style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}
    >
      <View style={styles.header}>
        <IconButton
          icon="x"
          label="Cerrar sin guardar"
          onPress={() => {
            Keyboard.dismiss();
            goBack();
          }}
        />
        <Text variant="heading" accessibilityRole="header">
          {editing ? (isExpense ? 'Editar gasto' : 'Editar ingreso') : isExpense ? 'Nuevo gasto' : 'Nuevo ingreso'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.flex} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {/* Categoría */}
          <Pressable
            onPress={() => setSheet('category')}
            accessibilityRole="button"
            accessibilityLabel={`Categoría: ${category?.name ?? 'sin elegir'}. Cambiar`}
            style={({ pressed }) => [styles.box, styles.categoryRow, field, pressed && styles.pressed]}
          >
            {category ? <CategoryBadge icon={category.icon} tone={category.tone} size={40} /> : null}
            <View style={styles.flex}>
              <Text variant="caption" tone="muted">
                Categoría
              </Text>
              <Text variant="heading">{category?.name ?? 'Elegir'}</Text>
            </View>
            <Icon name="chevron-right" size={18} color={colors.inkMuted} />
          </Pressable>

          {/* Valor · COP */}
          <View style={[styles.box, styles.amountBox, field]}>
            <Text variant="caption" tone="muted">
              Valor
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
                autoFocus={!editing}
                accessibilityLabel="Valor en pesos"
                maxFontSizeMultiplier={1.2}
                style={[styles.amountInput, { color: isExpense ? colors.ink : colors.income }]}
              />
              <View style={[styles.currency, { backgroundColor: colors.ground, borderColor: colors.hairline }]}>
                <Text variant="label" weight="bold">
                  COP
                </Text>
              </View>
            </View>
          </View>

          {goesNegative && account ? (
            <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
              {account.name} quedaría en {formatCOP(projected)}. Puedes guardarlo igual.
            </Text>
          ) : null}

          {/* Cuenta · Pagado */}
          <View style={styles.pair}>
            <Pressable
              onPress={() => setSheet('account')}
              accessibilityRole="button"
              accessibilityLabel={`Cuenta: ${account?.name}. Cambiar`}
              style={({ pressed }) => [styles.box, styles.cell, field, pressed && styles.pressed]}
            >
              <Text variant="caption" tone="muted">
                Cuenta
              </Text>
              <View style={styles.inline}>
                {account ? <View style={[styles.ink, { backgroundColor: accountInks[account.ink] }]} /> : null}
                <Text variant="body" numberOfLines={1} style={styles.flex}>
                  {account?.name}
                </Text>
                <Icon name="chevron-down" size={16} color={colors.inkMuted} />
              </View>
            </Pressable>
            <View style={[styles.box, styles.cell, styles.paidCell, field]}>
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

          {/* Fecha · Hoy/Ayer/Mañana */}
          <View style={[styles.pair, styles.raised]}>
            <Pressable
              onPress={() => setSheet('date')}
              accessibilityRole="button"
              accessibilityLabel={`Fecha: ${dateLabel(date)}, ${timeLabel(time)}. Cambiar`}
              style={({ pressed }) => [styles.box, styles.cell, styles.dateCell, field, pressed && styles.pressed]}
            >
              <Text variant="caption" tone="muted">
                Fecha
              </Text>
              <View style={styles.inline}>
                <Icon name="calendar" size={16} color={colors.inkMuted} />
                <Text variant="body" numberOfLines={1} style={styles.flex}>
                  {dateLabel(date)}
                </Text>
                <Text variant="caption" tone="muted" tabular>
                  {timeLabel(time)}
                </Text>
              </View>
            </Pressable>
            <View>
              <Pressable
                onPress={() => setQuickOpen((o) => !o)}
                accessibilityRole="button"
                accessibilityLabel="Elegir hoy, ayer o mañana"
                accessibilityState={{ expanded: quickOpen }}
                style={({ pressed }) => [styles.quick, { backgroundColor: colors.action }, pressed && styles.pressed]}
              >
                <Text variant="label" weight="bold" color={colors.onAction}>
                  {quick?.label ?? 'Fecha'}
                </Text>
                <Icon name={quickOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.onAction} />
              </Pressable>
              {quickOpen ? (
                <View style={[styles.menu, { backgroundColor: colors.surfaceRaised, borderColor: colors.hairline }]}>
                  {QUICK.map((q) => (
                    <Pressable
                      key={q.id}
                      onPress={() => {
                        setDate(startOfToday(q.offset));
                        setQuickOpen(false);
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: quick?.id === q.id }}
                      android_ripple={{ color: colors.hairline }}
                      style={styles.menuItem}
                    >
                      <Text variant="body" weight={quick?.id === q.id ? 'bold' : 'medium'}>
                        {q.label}
                      </Text>
                      {quick?.id === q.id ? <Icon name="check" size={16} /> : null}
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          </View>

          {/* Nombre */}
          <View style={[styles.box, styles.textBox, field]}>
            <Text variant="caption" tone="muted">
              Nombre
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={isExpense ? '¿Qué fue? Ej.: almuerzo corrientazo' : '¿De qué fue? Ej.: pago quincena'}
              placeholderTextColor={colors.inkMuted}
              accessibilityLabel="Nombre"
              maxLength={60}
              returnKeyType="next"
              style={[styles.input, { color: colors.ink }]}
            />
          </View>

          {/* Nota: ocupa el resto */}
          <View style={[styles.box, styles.textBox, field]}>
            <Text variant="caption" tone="muted">
              Nota
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Opcional"
              placeholderTextColor={colors.inkMuted}
              accessibilityLabel="Nota"
              multiline
              maxLength={300}
              style={[styles.input, styles.noteInput, { color: colors.ink }]}
            />
          </View>

          {/* Con el teclado cerrado, Guardar va justo después de la nota. */}
          {!keyboardOpen ? (
            <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
              {saveButton}
              {editing ? (
                <View style={styles.remove}>
                  <TextButton label="Eliminar movimiento" onPress={() => setConfirmOpen(true)} />
                </View>
              ) : null}
            </View>
          ) : null}
        </ScrollView>

      {/* Con el teclado abierto, Guardar se pega encima del teclado. */}
      {keyboardOpen ? (
        <View
          style={[
            styles.dock,
            { backgroundColor: colors.ground, borderTopColor: colors.hairline, marginBottom: keyboardOverlap },
          ]}
        >
          {saveButton}
        </View>
      ) : null}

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
      <DatePickerSheet
        visible={sheet === 'date'}
        value={date}
        onChange={setDate}
        onClose={() => setSheet(null)}
      />
      <ConfirmSheet
        visible={confirmOpen}
        title="¿Eliminar este movimiento?"
        message="Sale de la lista y deja de contar en los saldos."
        confirmLabel="Eliminar movimiento"
        destructive
        onConfirm={remove}
        onClose={() => setConfirmOpen(false)}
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
  body: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.md },
  box: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingHorizontal: space.md,
  },
  amountBox: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  amountLine: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  amountInput: {
    flex: 1,
    fontFamily: fontFamily.extrabold,
    fontSize: typeScale.amount.fontSize + 6,
    letterSpacing: typeScale.amount.letterSpacing,
    fontVariant: ['tabular-nums'],
    paddingVertical: space.xs,
  },
  currency: {
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space.sm + 2,
    paddingVertical: space.xs,
  },
  pair: { flexDirection: 'row', gap: space.md },
  raised: { zIndex: 2 },
  cell: { flex: 1, minHeight: 60, paddingHorizontal: space.lg, paddingVertical: space.sm, gap: space.xxs },
  paidCell: { flex: 0, minWidth: 96, alignItems: 'flex-start' },
  dateCell: { flex: 1 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  ink: { width: 12, height: 12, borderRadius: 3 },
  inkLarge: { width: 40, height: 26, borderRadius: 6 },
  quick: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 60,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
  },
  menu: {
    position: 'absolute',
    top: 64,
    right: 0,
    minWidth: 150,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: space.xs,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTarget,
    paddingHorizontal: space.lg,
  },
  textBox: { paddingHorizontal: space.lg, paddingTop: space.sm },
  input: {
    fontFamily: fontFamily.medium,
    fontSize: typeScale.body.fontSize,
    minHeight: 40,
    paddingVertical: space.xs,
  },
  noteInput: { minHeight: 56, textAlignVertical: 'top' },
  footer: { paddingTop: space.sm },
  saveBlock: { gap: space.xs },
  remove: { alignItems: 'center', paddingTop: space.md },
  dock: {
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
