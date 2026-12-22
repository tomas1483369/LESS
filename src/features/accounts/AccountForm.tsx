import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGoBack } from '@/features/navigation/useGoBack';
import {
  defaultStripArtFor,
  defaultWalletArtFor,
  stripArts,
  stripFamilies,
  walletArts,
  walletFamilies,
  type StripArtKey,
  type WalletArtKey,
} from '@/design/cardArt';
import { AccountCard } from '@/design/components/AccountCard';
import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { accountInks, fontFamily, radius, space, touchTarget, typeScale, type AccountInk } from '@/design/tokens';
import { useKeyboardOverlap } from '@/design/useKeyboardOverlap';
import { formatCOPDigits } from '@/domain/money';
import { useDataStore } from '@/features/data/store';

const MAX_DIGITS = 12;
const INKS = Object.keys(accountInks) as AccountInk[];
const INK_NAMES: Record<AccountInk, string> = {
  violeta: 'Morado',
  naranja: 'Naranja',
  rojo: 'Rojo',
  ocre: 'Verde',
  acero: 'Azul',
  turquesa: 'Turquesa',
};

/**
 * Crear o editar una cuenta: nombre, tipo, color y saldo actual.
 * El saldo actual se guarda como saldo inicial calculado (decisión 0014).
 */
export function AccountForm({ accountId }: { accountId?: string }) {
  const goBack = useGoBack('/billetera');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { accounts, balanceOf, addAccount, updateAccount, movementCountOf, archiveAccount } = useDataStore();

  const existing = accountId ? accounts.find((a) => a.id === accountId) : undefined;
  const isNew = !existing;
  const startBalance = existing ? balanceOf(existing.id) : 0;

  const [name, setName] = useState(existing?.name ?? '');
  const [kind, setKind] = useState(existing?.kind ?? '');
  const [ink, setInk] = useState<AccountInk>(existing?.ink ?? INKS[accounts.length % INKS.length]);
  const [digits, setDigits] = useState(startBalance > 0 ? String(startBalance) : '');
  const [balanceTouched, setBalanceTouched] = useState(false);
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const { visible: keyboardOpen, overlap: keyboardOverlap } = useKeyboardOverlap(rootRef);
  const [archiveNote, setArchiveNote] = useState<string | null>(null);
  // Sin elección (nulo), la tarjeta usa el diseño de su banco por el nombre (decisión 0015).
  const [cardArt, setCardArt] = useState<WalletArtKey | null>(existing?.cardArt ?? null);
  const [cardStrip, setCardStrip] = useState<StripArtKey | null>(existing?.cardStrip ?? null);

  const balance = Number(digits || '0');
  const canSave = name.trim().length > 0;
  const movementCount = existing ? movementCountOf(existing.id) : 0;
  // Un saldo negativo actual no se puede escribir con el teclado numérico; se conserva si no se toca.
  const keepsNegative = startBalance < 0 && !balanceTouched;
  const shownArt = cardArt ?? defaultWalletArtFor(name);
  const shownStrip = cardStrip ?? defaultStripArtFor(name);

  if (accountId && !existing) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.ground }]}>
        <Text variant="body">Esta cuenta ya no existe.</Text>
        <TextButton label="Volver" onPress={() => goBack()} />
      </View>
    );
  }

  const save = () => {
    if (!canSave) return;
    const input = { name, kind, ink, cardArt, cardStrip, currentBalance: keepsNegative ? startBalance : balance };
    if (existing) updateAccount(existing.id, input);
    else addAccount(input);
    Keyboard.dismiss();
    goBack();
  };

  const archive = () => {
    if (!existing) return;
    const result = archiveAccount(existing.id);
    if (result === 'archived') {
      Keyboard.dismiss();
      goBack();
    } else if (result === 'has-balance') {
      setArchiveNote('Tiene saldo: déjalo en $ 0 (o transfiérelo a otra cuenta) antes de archivarla.');
    } else {
      setArchiveNote(`Tiene ${movementCount} ${movementCount === 1 ? 'movimiento' : 'movimientos'}: por ahora solo se archivan cuentas sin movimientos.`);
    }
  };

  const field = { backgroundColor: colors.surface, borderColor: colors.hairline };
  const saveButton = <PrimaryButton label={isNew ? 'Crear cuenta' : 'Guardar cambios'} onPress={save} disabled={!canSave} />;

  return (
    <View ref={rootRef} style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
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
          {isNew ? 'Nueva cuenta' : 'Editar cuenta'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.body, { paddingBottom: space.xxxl + keyboardOverlap }]}
        keyboardShouldPersistTaps="handled"
      >
        <AccountCard
          name={name.trim() || 'Nombre de la cuenta'}
          kind={kind.trim() || 'Tipo de cuenta'}
          balance={keepsNegative ? startBalance : balance}
          ink={ink}
          art={shownArt}
          size="full"
        />
        <AccountCard
          name={name.trim() || 'Nombre de la cuenta'}
          kind={kind.trim() || 'Tipo de cuenta'}
          balance={keepsNegative ? startBalance : balance}
          ink={ink}
          strip={shownStrip}
          size="stacked"
        />

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Nombre
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ej.: Nequi, Davivienda, Efectivo"
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel="Nombre de la cuenta"
            maxLength={40}
            autoFocus={isNew}
            style={[styles.input, { color: colors.ink }]}
          />
        </View>

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Tipo
          </Text>
          <TextInput
            value={kind}
            onChangeText={setKind}
            placeholder="Ej.: Cuenta de ahorros, Billetera digital"
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel="Tipo de cuenta"
            maxLength={40}
            style={[styles.input, { color: colors.ink }]}
          />
        </View>

        <View style={[styles.box, styles.amountBox, field]}>
          <Text variant="caption" tone="muted">
            Saldo actual
          </Text>
          <View style={styles.amountLine}>
            <Text variant="title" tone="muted">
              $
            </Text>
            <TextInput
              value={digits ? formatCOPDigits(balance) : ''}
              onChangeText={(t) => {
                setBalanceTouched(true);
                setDigits(t.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS));
              }}
              placeholder={keepsNegative ? `−${formatCOPDigits(startBalance)}` : '0'}
              placeholderTextColor={colors.inkMuted}
              keyboardType="number-pad"
              accessibilityLabel="Saldo actual en pesos"
              maxFontSizeMultiplier={1.2}
              style={[styles.amountInput, { color: colors.ink }]}
            />
          </View>
          <Text variant="caption" tone="muted" style={styles.hint}>
            Lo que dice tu banco hoy. No cuenta como ingreso ni gasto.
          </Text>
        </View>

        {shownArt === 'generico' ? (
          <View style={[styles.box, styles.textBox, styles.colorBox, field]}>
            <Text variant="caption" tone="muted">
              Color
            </Text>
            <View style={styles.swatches} accessibilityRole="radiogroup">
              {INKS.map((key) => {
                const selected = key === ink;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setInk(key)}
                    accessibilityRole="radio"
                    accessibilityLabel={INK_NAMES[key]}
                    accessibilityState={{ selected }}
                    hitSlop={4}
                    style={[
                      styles.swatch,
                      { backgroundColor: accountInks[key] },
                      selected && { borderColor: colors.ink },
                    ]}
                  >
                    {selected ? <Icon name="check" size={18} color="#FFFFFF" /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <DesignPicker
          title="Diseño en la Billetera"
          groups={walletFamilies}
          selected={shownArt}
          label={(k) => walletArts[k].label}
          onSelect={setCardArt}
          render={(k) => <AccountCard name={walletArts[k].label} kind="" balance={0} hidden ink={ink} art={k} size="compact" style={styles.thumbCard} />}
        />
        <DesignPicker
          title="Diseño en Inicio"
          groups={stripFamilies}
          selected={shownStrip}
          label={(k) => stripArts[k].label}
          onSelect={setCardStrip}
          render={(k) => <AccountCard name={stripArts[k].label} kind="" balance={0} hidden ink={ink} strip={k} size="stacked" style={styles.stripThumb} />}
        />

        {!keyboardOpen ? saveButton : null}

        {existing ? (
          <View style={styles.archive}>
            <TextButton label="Archivar cuenta" onPress={archive} />
            {archiveNote ? (
              <Text variant="caption" tone="muted" accessibilityLiveRegion="polite">
                {archiveNote}
              </Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      {/* Con el teclado abierto, Guardar se pega encima del teclado (como en el registro). */}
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
    </View>
  );
}

/** Selector de diseños agrupados por cuenta (Billetera o Inicio). */
function DesignPicker<K extends string>({
  title,
  groups,
  selected,
  label,
  onSelect,
  render,
}: {
  title: string;
  groups: { family: string; keys: K[] }[];
  selected: K;
  label: (k: K) => string;
  onSelect: (k: K) => void;
  render: (k: K) => ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.box, styles.designBox, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <Text variant="caption" tone="muted" style={styles.designTitle}>
        {title} · {label(selected)}
      </Text>
      {groups.map(({ family, keys }) => (
        <View key={family} style={styles.family}>
          <Text variant="label" style={styles.designTitle}>
            {family}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.designRow}>
            {keys.map((key) => {
              const on = key === selected;
              return (
                <Pressable
                  key={key}
                  onPress={() => onSelect(key)}
                  accessibilityRole="radio"
                  accessibilityLabel={`${title}, ${family}: ${label(key)}`}
                  accessibilityState={{ selected: on }}
                  style={[styles.thumb, { borderColor: on ? colors.ink : 'transparent' }]}
                >
                  {render(key)}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stripThumb: { width: 220 },
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.md },
  flex: { flex: 1 },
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
  textBox: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  colorBox: { paddingBottom: space.md, gap: space.sm },
  input: {
    fontFamily: fontFamily.medium,
    fontSize: typeScale.body.fontSize,
    minHeight: 40,
    paddingVertical: space.xs,
  },
  swatches: { flexDirection: 'row', justifyContent: 'space-between' },
  // 44 dp + hitSlop 4 = área de toque de 48 dp; así caben las 6 tintas en una fila.
  swatch: {
    width: touchTarget - 4,
    height: touchTarget - 4,
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  designBox: { paddingVertical: space.sm, gap: space.sm },
  designTitle: { paddingHorizontal: space.lg },
  family: { gap: space.xs },
  designRow: { paddingHorizontal: space.lg, gap: space.sm },
  thumb: { borderWidth: 3, borderRadius: radius.lg + 3 },
  thumbCard: { width: 148, flex: 0 },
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
  hint: { marginTop: space.xxs },
  archive: { alignItems: 'center', gap: space.xs, paddingTop: space.sm },
  dock: { paddingHorizontal: space.lg, paddingVertical: space.sm, borderTopWidth: StyleSheet.hairlineWidth },
});
