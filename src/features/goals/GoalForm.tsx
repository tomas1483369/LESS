import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { DatePickerSheet } from '@/design/components/DatePickerSheet';
import { Icon, type IconName } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categorySolid, fontFamily, radius, space, touchTarget, typeScale, type CategoryTone } from '@/design/tokens';
import { localISODate } from '@/domain/dates';
import { formatCOPDigits } from '@/domain/money';
import { CATEGORY_ICONS } from '@/features/categories/icons';
import { TONES, TONE_NAMES } from '@/features/categories/tones';
import { useDataStore } from '@/features/data/store';
import { useGoBack } from '@/features/navigation/useGoBack';

import { deadlineDate, formatDeadline } from './status';

const MAX_DIGITS = 12;
const MAX_NAME = 60;

/** Crear o editar una meta de ahorro: nombre, objetivo, fecha límite opcional, ícono y color. */
export function GoalForm({ goalId }: { goalId?: string }) {
  const goBack = useGoBack('/metas');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { goals, addGoal, updateGoal, archiveGoal } = useDataStore();
  const existing = goalId ? goals.find((g) => g.id === goalId) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [digits, setDigits] = useState(existing ? String(existing.target) : '');
  const [deadline, setDeadline] = useState<string | null>(existing?.deadline ?? null);
  const [icon, setIcon] = useState<IconName>(existing?.icon ?? 'flag');
  const [tone, setTone] = useState<CategoryTone>(existing?.tone ?? 'cielo');
  const [dateOpen, setDateOpen] = useState(false);
  const [touched, setTouched] = useState(false);

  if (goalId && !existing) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.ground }]}>
        <Text variant="body">Esta meta ya no existe.</Text>
        <TextButton label="Volver" onPress={() => goBack()} />
      </View>
    );
  }

  const target = digits ? Number(digits) : 0;
  const problem = !name.trim() ? 'Ponle un nombre a la meta' : target <= 0 ? 'Escribe cuánto quieres ahorrar' : null;
  const close = () => {
    Keyboard.dismiss();
    goBack();
  };
  const save = () => {
    setTouched(true);
    if (problem) return;
    const input = { name: name.trim().slice(0, MAX_NAME), icon, tone, target, deadline };
    if (existing) updateGoal(existing.id, input);
    else addGoal(input);
    close();
  };
  const field = { backgroundColor: colors.surface, borderColor: colors.hairline };

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="x" label="Cerrar sin guardar" onPress={close} />
        <Text variant="heading" accessibilityRole="header">
          {existing ? 'Editar meta' : 'Nueva meta'}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]} keyboardShouldPersistTaps="handled">
        <View style={styles.preview}>
          <CategoryBadge icon={icon} tone={tone} size={64} />
          <Text variant="title" numberOfLines={1}>
            {name.trim() || 'Mi meta'}
          </Text>
        </View>

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Nombre
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ej.: Viaje a la costa, Fondo de emergencia"
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel="Nombre de la meta"
            maxLength={MAX_NAME}
            autoFocus={!existing}
            style={[styles.input, { color: colors.ink }]}
          />
        </View>

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Quiero ahorrar
          </Text>
          <View style={styles.amountLine}>
            <Text variant="title" tone="muted">
              $
            </Text>
            <TextInput
              value={digits ? formatCOPDigits(target) : ''}
              onChangeText={(t) => setDigits(t.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS))}
              placeholder="0"
              placeholderTextColor={colors.inkMuted}
              keyboardType="number-pad"
              accessibilityLabel="Objetivo en pesos"
              maxFontSizeMultiplier={1.2}
              style={[styles.amountInput, { color: colors.ink }]}
            />
          </View>
        </View>

        <View style={[styles.box, styles.dateRow, field]}>
          <Pressable
            onPress={() => setDateOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={deadline ? `Fecha límite: ${formatDeadline(deadline)}. Cambiar` : 'Agregar fecha límite'}
            style={styles.flexRow}
          >
            <Icon name="calendar" size={20} />
            <View style={styles.flex}>
              <Text variant="body">{deadline ? formatDeadline(deadline) : 'Sin fecha límite'}</Text>
              <Text variant="caption" tone="muted">
                {deadline ? 'LESS te dice cuánto apartar cada mes' : 'Opcional: toca para elegir para cuándo'}
              </Text>
            </View>
          </Pressable>
          {deadline ? <IconButton icon="x" label="Quitar fecha límite" onPress={() => setDeadline(null)} /> : null}
        </View>

        <View style={[styles.box, styles.gridBox, field]}>
          <Text variant="caption" tone="muted">
            Color
          </Text>
          <View style={styles.grid} accessibilityRole="radiogroup">
            {TONES.map((t) => {
              const selected = t === tone;
              const c = categorySolid[t];
              return (
                <Pressable
                  key={t}
                  onPress={() => setTone(t)}
                  accessibilityRole="radio"
                  accessibilityLabel={TONE_NAMES[t]}
                  accessibilityState={{ selected }}
                  style={[styles.swatch, { backgroundColor: c.bg, borderColor: selected ? colors.ink : 'transparent' }]}
                >
                  {selected ? <Icon name="check" size={18} color={c.fg} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.box, styles.gridBox, field]}>
          <Text variant="caption" tone="muted">
            Ícono
          </Text>
          <View style={styles.grid} accessibilityRole="radiogroup">
            {(['flag', ...CATEGORY_ICONS.filter((i) => i !== 'flag')] as IconName[]).map((ic) => {
              const selected = ic === icon;
              const c = categorySolid[tone];
              return (
                <Pressable
                  key={ic}
                  onPress={() => setIcon(ic)}
                  accessibilityRole="radio"
                  accessibilityLabel={`Ícono ${ic}`}
                  accessibilityState={{ selected }}
                  style={[styles.iconCell, { backgroundColor: selected ? c.bg : 'transparent', borderColor: selected ? c.bg : colors.hairline }]}
                >
                  <Icon name={ic} size={20} color={selected ? c.fg : colors.ink} />
                </Pressable>
              );
            })}
          </View>
        </View>

        {touched && problem ? (
          <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
            {problem}
          </Text>
        ) : null}
        <PrimaryButton label={existing ? 'Guardar cambios' : 'Crear meta'} onPress={save} />

        {existing ? (
          <View style={styles.archive}>
            <TextButton
              label="Archivar meta"
              onPress={() => {
                archiveGoal(existing.id);
                Keyboard.dismiss();
                goBack();
              }}
            />
            <Text variant="caption" tone="muted" align="center">
              Deja de aparecer en la lista. Lo ahorrado queda registrado.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      <DatePickerSheet
        visible={dateOpen}
        value={deadline ? deadlineDate(deadline) : new Date(new Date().getFullYear(), new Date().getMonth() + 6, 1)}
        onChange={(d) => setDeadline(localISODate(d))}
        onClose={() => setDateOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.md },
  flex: { flex: 1 },
  flexRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md, minHeight: 48 },
  headerSpacer: { width: 40 },
  body: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.md },
  preview: { alignItems: 'center', gap: space.sm, paddingVertical: space.sm },
  box: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
  textBox: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  input: { fontFamily: fontFamily.medium, fontSize: typeScale.body.fontSize, minHeight: 40, paddingVertical: space.xs },
  amountLine: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  amountInput: {
    flex: 1,
    fontFamily: fontFamily.extrabold,
    fontSize: typeScale.amount.fontSize + 6,
    letterSpacing: typeScale.amount.letterSpacing,
    fontVariant: ['tabular-nums'],
    paddingVertical: space.xs,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, minHeight: 64, gap: space.sm },
  gridBox: { padding: space.lg, gap: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  swatch: {
    width: touchTarget - 4,
    height: touchTarget - 4,
    borderRadius: radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCell: {
    width: touchTarget - 4,
    height: touchTarget - 4,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  archive: { alignItems: 'center', gap: space.xs, paddingTop: space.sm },
});
