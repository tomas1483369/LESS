import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { accountInks, fontFamily, radius, space, touchTarget } from '@/design/tokens';
import { formatCOPDigits } from '@/domain/money';
import { localISODate, useDemoStore } from '@/features/demo/store';

type MovementType = 'expense' | 'income';

const MAX_DIGITS = 10;
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del'] as const;

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { accounts, categories, addMovement } = useDemoStore();

  const [type, setType] = useState<MovementType>('expense');
  const [digits, setDigits] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const amount = Number(digits || '0');
  const typeCategories = categories.filter((c) => c.type === type);
  const chosenCategory = typeCategories.find((c) => c.id === categoryId) ?? null;

  const press = (k: (typeof keys)[number]) => {
    if (k === 'del') return setDigits((d) => d.slice(0, -1));
    setDigits((d) => {
      const next = (d + k).replace(/^0+/, '');
      return next.length > MAX_DIGITS ? d : next;
    });
  };

  const save = () => {
    if (amount <= 0) return;
    addMovement({
      type,
      amount,
      accountId,
      categoryId: chosenCategory?.id ?? typeCategories[0]?.id ?? '',
      note: note.trim(),
      date: localISODate(),
    });
    router.back();
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.sm }]}>
      <View style={styles.header}>
        <IconButton icon="x" label="Cerrar sin guardar" onPress={() => router.back()} />
        <View style={[styles.segment, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          {(['expense', 'income'] as const).map((t) => {
            const on = type === t;
            return (
              <Pressable
                key={t}
                onPress={() => {
                  setType(t);
                  setCategoryId(null);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[styles.segmentItem, on && { backgroundColor: colors.action }]}
              >
                <Text variant="label" weight="bold" color={on ? colors.onAction : colors.inkMuted}>
                  {t === 'expense' ? 'Gasto' : 'Ingreso'}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.amountWrap} accessible accessibilityLabel={`Monto: ${amount} pesos`}>
        <Text variant="title" tone="muted" style={styles.amountCurrency}>
          {type === 'expense' ? '\u2212$' : '+$'}
        </Text>
        <Text
          variant="numeral"
          tabular
          numberOfLines={1}
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.2}
          tone={amount === 0 ? 'muted' : type === 'income' ? 'income' : 'ink'}
        >
          {formatCOPDigits(amount)}
        </Text>
      </View>

      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Descripción (opcional)"
        placeholderTextColor={colors.inkMuted}
        accessibilityLabel="Descripción"
        returnKeyType="done"
        maxLength={60}
        style={[
          styles.note,
          { color: colors.ink, borderColor: colors.hairline, backgroundColor: colors.surface, fontFamily: fontFamily.medium },
        ]}
      />

      <Text variant="caption" tone="muted" style={styles.caption}>
        Cuenta
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {accounts.map((a) => {
          const on = a.id === accountId;
          return (
            <Pressable
              key={a.id}
              onPress={() => setAccountId(a.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={[
                styles.chip,
                { borderColor: on ? accountInks[a.ink] : colors.hairline },
                on && { backgroundColor: accountInks[a.ink] },
              ]}
            >
              <View style={[styles.chipInk, { backgroundColor: on ? '#FFFFFF' : accountInks[a.ink] }]} />
              <Text variant="label" color={on ? '#FFFFFF' : colors.ink}>
                {a.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text variant="caption" tone="muted" style={styles.caption}>
        Categoría
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {typeCategories.map((c) => {
          const on = c.id === chosenCategory?.id;
          return (
            <Pressable
              key={c.id}
              onPress={() => setCategoryId(on ? null : c.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              style={[
                styles.chip,
                { borderColor: on ? colors.ink : colors.hairline },
                on && { backgroundColor: colors.selected },
              ]}
            >
              <Icon name={c.icon} size={16} color={colors.ink} />
              <Text variant="label">{c.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.flex} />

      <View style={[styles.keypad, { paddingBottom: insets.bottom + space.md }]}>
        <View style={styles.keys}>
          {keys.map((k) => (
            <Pressable
              key={k}
              onPress={() => press(k)}
              accessibilityRole="button"
              accessibilityLabel={k === 'del' ? 'Borrar' : k === '000' ? 'Tres ceros' : k}
              android_ripple={{ color: colors.hairline }}
              style={({ pressed }) => [styles.key, pressed && { backgroundColor: colors.surface }]}
            >
              {k === 'del' ? (
                <Icon name="delete" size={22} />
              ) : (
                <Text variant="title" weight="semibold" tabular>
                  {k}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
        <PrimaryButton
          label={type === 'expense' ? 'Guardar gasto' : 'Guardar ingreso'}
          onPress={save}
          disabled={amount <= 0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
  },
  headerSpacer: { width: 40 },
  segment: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
  },
  segmentItem: {
    minHeight: 40,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    justifyContent: 'center',
  },
  amountWrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
    marginTop: space.xxl,
  },
  amountCurrency: { marginTop: 6, marginRight: space.xs },
  note: {
    marginHorizontal: space.lg,
    marginTop: space.xl,
    minHeight: touchTarget,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: space.lg,
    fontSize: 15,
  },
  caption: { marginTop: space.lg, marginBottom: space.sm, paddingHorizontal: space.xl },
  chips: { paddingHorizontal: space.lg, gap: space.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 40,
    paddingHorizontal: space.md + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  chipInk: { width: 10, height: 10, borderRadius: 3 },
  keypad: { paddingHorizontal: space.lg, gap: space.md },
  keys: { flexDirection: 'row', flexWrap: 'wrap' },
  key: {
    width: '33.333%',
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
});
