import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGoBack } from '@/features/navigation/useGoBack';
import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { ConfirmSheet } from '@/design/components/ConfirmSheet';
import { DatePickerSheet } from '@/design/components/DatePickerSheet';
import { Icon } from '@/design/components/Icon';
import { PickerSheet } from '@/design/components/PickerSheet';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { accountInks, fontFamily, radius, space, typeScale } from '@/design/tokens';
import { useKeyboardOverlap } from '@/design/useKeyboardOverlap';
import { dayLabel, localISODate } from '@/domain/dates';
import { balanceAfter, transferProblem } from '@/domain/ledger';
import { formatCOP, formatCOPDigits } from '@/domain/money';
import { useDataStore, type Transfer } from '@/features/data/store';
import { hapticSuccess, hapticWarning } from '@/design/haptics';

const MAX_DIGITS = 10;

function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/**
 * Transferencia entre cuentas propias (decisión 0016): de · a · valor · fecha · nota.
 * No es gasto ni ingreso. Sin `transfer` crea una; con `transfer` la edita.
 */
export function TransferForm({ transfer }: { transfer?: Transfer }) {
  const goBack = useGoBack('/');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { accounts, balanceOf, addTransfer, updateTransfer, removeTransfer } = useDataStore();
  const editing = transfer !== undefined;

  const [fromId, setFromId] = useState(transfer?.fromAccountId ?? accounts[0]?.id ?? '');
  const [toId, setToId] = useState(
    transfer?.toAccountId ?? accounts.find((a) => a.id !== (transfer?.fromAccountId ?? accounts[0]?.id))?.id ?? '',
  );
  const [digits, setDigits] = useState(transfer ? String(transfer.amount) : '');
  const [date, setDate] = useState(() => (transfer ? fromISODate(transfer.date) : today()));
  const [time] = useState(() => transfer?.time ?? nowTime());
  const [note, setNote] = useState(transfer?.note ?? '');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'from' | 'to' | 'date' | null>(null);
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const { visible: keyboardOpen, overlap: keyboardOverlap } = useKeyboardOverlap(rootRef);

  const amount = Number(digits || '0');
  // Aviso (no bloqueo) si la cuenta de origen queda en negativo (decisión 0019).
  const fromCurrent = fromId ? balanceOf(fromId) : 0;
  const previousEffectOnFrom = transfer
    ? (transfer.toAccountId === fromId ? transfer.amount : 0) - (transfer.fromAccountId === fromId ? transfer.amount : 0)
    : 0;
  const fromAfter = fromId
    ? balanceAfter(fromCurrent, fromId, {
        previous: { accountId: fromId, delta: previousEffectOnFrom },
        next: { accountId: fromId, delta: -amount },
      })
    : 0;
  const from = accounts.find((a) => a.id === fromId);
  const to = accounts.find((a) => a.id === toId);
  const problem = transferProblem({ fromAccountId: fromId, toAccountId: toId, amount });
  const sameAccount = fromId !== '' && fromId === toId;

  const save = () => {
    if (problem) return;
    const data = { fromAccountId: fromId, toAccountId: toId, amount, note: note.trim(), date: localISODate(date), time };
    try {
      if (transfer) updateTransfer(transfer.id, data);
      else addTransfer(data);
    } catch {
      setSaveError('No se pudo guardar la transferencia. Revisa las cuentas y el valor.');
      return;
    }
    hapticSuccess();
    Keyboard.dismiss();
    goBack();
  };

  const remove = () => {
    if (transfer) removeTransfer(transfer.id);
    hapticWarning();
    Keyboard.dismiss();
    goBack();
  };

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const field = { backgroundColor: colors.surface, borderColor: colors.hairline };
  const saveButton = (
    <PrimaryButton label={editing ? 'Guardar cambios' : 'Transferir'} onPress={save} disabled={problem !== null} />
  );

  const accountItems = accounts.map((a) => ({
    id: a.id,
    label: a.name,
    detail: a.kind,
    leading: <View style={[styles.inkLarge, { backgroundColor: accountInks[a.ink] }]} />,
  }));

  const accountCell = (role: 'from' | 'to') => {
    const account = role === 'from' ? from : to;
    const title = role === 'from' ? 'De' : 'A';
    return (
      <Pressable
        onPress={() => setSheet(role)}
        accessibilityRole="button"
        accessibilityLabel={`${role === 'from' ? 'Cuenta de origen' : 'Cuenta de destino'}: ${account?.name ?? 'sin elegir'}. Cambiar`}
        style={({ pressed }) => [styles.box, styles.accountRow, field, pressed && styles.pressed]}
      >
        <Text variant="caption" tone="muted" style={styles.accountTitle}>
          {title}
        </Text>
        {account ? <View style={[styles.ink, { backgroundColor: accountInks[account.ink] }]} /> : null}
        <View style={styles.flex}>
          <Text variant="body" numberOfLines={1}>
            {account?.name ?? 'Elegir cuenta'}
          </Text>
          {account ? (
            <Text variant="caption" tone="muted" tabular>
              Saldo {formatCOP(balanceOf(account.id))}
            </Text>
          ) : null}
        </View>
        <Icon name="chevron-down" size={16} color={colors.inkMuted} />
      </Pressable>
    );
  };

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
          {editing ? 'Editar transferencia' : 'Transferencia'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.flex} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {accountCell('from')}
        <View style={styles.swapLine}>
          <IconButton icon="repeat" label="Intercambiar origen y destino" onPress={swap} />
        </View>
        {accountCell('to')}
        {saveError ? (
          <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
            {saveError}
          </Text>
        ) : null}
        {sameAccount ? (
          <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
            Elige dos cuentas distintas.
          </Text>
        ) : null}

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
              style={[styles.amountInput, { color: colors.ink }]}
            />
          </View>
          <Text variant="caption" tone="muted">
            No cuenta como gasto ni ingreso.
          </Text>
          {amount > 0 && from && fromAfter < 0 && fromAfter < fromCurrent ? (
            <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
              {from.name} quedaría en {formatCOP(fromAfter)}. Puedes transferir igual.
            </Text>
          ) : null}
        </View>

        <Pressable
          onPress={() => setSheet('date')}
          accessibilityRole="button"
          accessibilityLabel={`Fecha: ${dayLabel(localISODate(date))}. Cambiar`}
          style={({ pressed }) => [styles.box, styles.dateRow, field, pressed && styles.pressed]}
        >
          <Icon name="calendar" size={16} color={colors.inkMuted} />
          <Text variant="body" style={styles.flex}>
            {dayLabel(localISODate(date))}
          </Text>
          <Icon name="chevron-right" size={16} color={colors.inkMuted} />
        </Pressable>

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Nota
          </Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Opcional. Ej.: para el mercado del mes"
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel="Nota"
            maxLength={300}
            style={[styles.input, { color: colors.ink }]}
          />
        </View>

        {!keyboardOpen ? (
          <View style={[styles.footer, { paddingBottom: insets.bottom + space.md }]}>
            {saveButton}
            {editing ? (
              <View style={styles.remove}>
                <TextButton label="Eliminar transferencia" onPress={() => setConfirmOpen(true)} />
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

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
        visible={sheet === 'from' || sheet === 'to'}
        title={sheet === 'to' ? 'Cuenta de destino' : 'Cuenta de origen'}
        selectedId={sheet === 'to' ? toId : fromId}
        items={accountItems}
        onSelect={(id) => (sheet === 'to' ? setToId(id) : setFromId(id))}
        onClose={() => setSheet(null)}
      />
      <DatePickerSheet visible={sheet === 'date'} value={date} onChange={setDate} onClose={() => setSheet(null)} />
      <ConfirmSheet
        visible={confirmOpen}
        title="¿Eliminar esta transferencia?"
        message="Los saldos de las dos cuentas vuelven a como estaban."
        confirmLabel="Eliminar transferencia"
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
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 64, paddingHorizontal: space.lg },
  accountTitle: { width: 24 },
  ink: { width: 12, height: 12, borderRadius: 3 },
  inkLarge: { width: 40, height: 26, borderRadius: 6 },
  swapLine: { alignItems: 'center', marginVertical: -space.sm },
  amountBox: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.sm },
  amountLine: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  amountInput: {
    flex: 1,
    fontFamily: fontFamily.extrabold,
    fontSize: typeScale.amount.fontSize + 6,
    letterSpacing: typeScale.amount.letterSpacing,
    fontVariant: ['tabular-nums'],
    paddingVertical: space.xs,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 56, paddingHorizontal: space.lg },
  textBox: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  input: { fontFamily: fontFamily.medium, fontSize: typeScale.body.fontSize, minHeight: 40, paddingVertical: space.xs },
  footer: { paddingTop: space.sm },
  remove: { alignItems: 'center', paddingTop: space.md },
  dock: { paddingHorizontal: space.lg, paddingVertical: space.sm, borderTopWidth: StyleSheet.hairlineWidth },
});
