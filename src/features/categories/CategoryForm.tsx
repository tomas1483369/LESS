import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGoBack } from '@/features/navigation/useGoBack';
import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { Icon, type IconName } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categorySolid, categoryTones, fontFamily, radius, space, touchTarget, typeScale, type CategoryTone } from '@/design/tokens';
import { categoryNameProblem, MAX_CATEGORY_NAME } from '@/domain/categories';
import { useDataStore } from '@/features/data/store';

import { CATEGORY_ICONS } from './icons';

const TONES = Object.keys(categoryTones) as CategoryTone[];
const TONE_NAMES: Record<CategoryTone, string> = {
  lila: 'Morado',
  durazno: 'Naranja',
  cielo: 'Azul',
  arena: 'Amarillo',
  rosa: 'Rojo',
  menta: 'Cian',
  hoja: 'Verde',
  pizarra: 'Gris',
  fucsia: 'Fucsia',
  indigo: 'Índigo',
  petroleo: 'Petróleo',
  lima: 'Lima',
  coral: 'Coral',
  cafe: 'Café',
  acero: 'Acero',
  vino: 'Vino',
};

type Props = { categoryId?: string; type?: 'expense' | 'income' };

/** Crear o editar una categoría: nombre, ícono, color y favorita. */
export function CategoryForm({ categoryId, type: newType = 'expense' }: Props) {
  const goBack = useGoBack('/categorias');
  const insets = useSafeAreaInsets();
  const { colors, scheme } = useTheme();
  const { categories, addCategory, updateCategory, categoryUseCount, archiveCategory } = useDataStore();

  const existing = categoryId ? categories.find((c) => c.id === categoryId) : undefined;
  const type = existing?.type ?? newType;
  const [name, setName] = useState(existing?.name ?? '');
  const [icon, setIcon] = useState<IconName>(existing?.icon ?? 'tag');
  const [tone, setTone] = useState<CategoryTone>(existing?.tone ?? 'lila');
  const [isFavorite, setIsFavorite] = useState(existing?.isFavorite ?? false);
  const [touched, setTouched] = useState(false);
  const [archiveNote, setArchiveNote] = useState<string | null>(null);

  const problem = categoryNameProblem(name, type, categories, existing?.id);
  const uses = existing ? categoryUseCount(existing.id) : 0;

  if (categoryId && !existing) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.ground }]}>
        <Text variant="body">Esta categoría ya no existe.</Text>
        <TextButton label="Volver" onPress={() => goBack()} />
      </View>
    );
  }

  const close = () => {
    Keyboard.dismiss();
    goBack();
  };

  const save = () => {
    setTouched(true);
    if (problem) return;
    const input = { name, icon, tone, isFavorite };
    if (existing) updateCategory(existing.id, input);
    else addCategory(type, input);
    close();
  };

  const archive = () => {
    if (!existing) return;
    if (archiveCategory(existing.id)) close();
    else setArchiveNote(`Tiene ${uses} ${uses === 1 ? 'movimiento' : 'movimientos'}: por ahora solo se archivan categorías sin movimientos.`);
  };

  const field = { backgroundColor: colors.surface, borderColor: colors.hairline };
  const typeLabel = type === 'income' ? 'ingreso' : 'gasto';

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="x" label="Cerrar sin guardar" onPress={close} />
        <Text variant="heading" accessibilityRole="header">
          {existing ? 'Editar categoría' : `Nueva categoría de ${typeLabel}`}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.preview}>
          <CategoryBadge icon={icon} tone={tone} size={64} />
          <Text variant="title" numberOfLines={1}>
            {name.trim() || 'Nombre'}
          </Text>
        </View>

        <View style={[styles.box, styles.textBox, field]}>
          <Text variant="caption" tone="muted">
            Nombre
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={() => setTouched(true)}
            placeholder={type === 'income' ? 'Ej.: Arriendos, Freelance' : 'Ej.: Mascotas, Suscripciones'}
            placeholderTextColor={colors.inkMuted}
            accessibilityLabel="Nombre de la categoría"
            maxLength={MAX_CATEGORY_NAME + 5}
            autoFocus={!existing}
            style={[styles.input, { color: colors.ink }]}
          />
        </View>
        {touched && problem ? (
          <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
            {problem}
          </Text>
        ) : null}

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
                  {selected ? <Icon name="check" size={18} color={c.fg} /> : <View style={[styles.dot, { backgroundColor: c.fg }]} />}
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
            {CATEGORY_ICONS.map((ic) => {
              const selected = ic === icon;
              const c = categoryTones[tone][scheme];
              return (
                <Pressable
                  key={ic}
                  onPress={() => setIcon(ic)}
                  accessibilityRole="radio"
                  accessibilityLabel={`Ícono ${ic}`}
                  accessibilityState={{ selected }}
                  style={[
                    styles.iconCell,
                    { backgroundColor: selected ? c.bg : 'transparent', borderColor: selected ? c.fg : colors.hairline },
                  ]}
                >
                  <Icon name={ic} size={20} color={selected ? c.fg : colors.ink} />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[styles.box, styles.favRow, field]}>
          <View style={styles.flex}>
            <Text variant="body">Favorita</Text>
            <Text variant="caption" tone="muted">
              Aparece primero al registrar.
            </Text>
          </View>
          <Switch
            value={isFavorite}
            onValueChange={setIsFavorite}
            accessibilityLabel="Favorita"
            trackColor={{ false: colors.hairline, true: colors.income }}
            thumbColor="#FFFFFF"
          />
        </View>

        <PrimaryButton label={existing ? 'Guardar cambios' : 'Crear categoría'} onPress={save} disabled={!!problem} />

        {existing ? (
          <View style={styles.archive}>
            <TextButton label="Archivar categoría" onPress={archive} />
            {archiveNote ? (
              <Text variant="caption" tone="muted" align="center" accessibilityLiveRegion="polite">
                {archiveNote}
              </Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
  preview: { alignItems: 'center', gap: space.sm, paddingVertical: space.sm },
  box: { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
  textBox: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  input: { fontFamily: fontFamily.medium, fontSize: typeScale.body.fontSize, minHeight: 40, paddingVertical: space.xs },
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
  dot: { width: 10, height: 10, borderRadius: 5 },
  iconCell: {
    width: touchTarget - 4,
    height: touchTarget - 4,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg, minHeight: 64, gap: space.md },
  archive: { alignItems: 'center', gap: space.xs, paddingTop: space.sm },
});
