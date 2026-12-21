import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { Icon } from '@/design/components/Icon';
import { PickerSheet } from '@/design/components/PickerSheet';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categoryChartColors, categoryTones, radius, space } from '@/design/tokens';
import { budgetOverview, type BudgetRow } from '@/domain/budgets';
import { currentYearMonth, monthLong, sameYearMonth, type YearMonth } from '@/domain/dates';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { useDataStore, type Category } from '@/features/data/store';

import { LimitEditor } from './LimitEditor';

type Props = {
  visible: boolean;
  month: YearMonth;
  hidden: boolean;
  onClose: () => void;
  onOpenStats: () => void;
};

/**
 * Hoja del Inicio con los gastos del mes contra el presupuesto de cada categoría (decisión 0023):
 * pagado en color, pendiente en un tono más claro, y lo que queda o cuánto se pasó.
 */
export function BudgetSheet({ visible, month, hidden, onClose, onOpenStats }: Props) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { movements, categories, budgets, setBudget } = useDataStore();
  const [editing, setEditing] = useState<Category | null>(null);
  const [adding, setAdding] = useState(false);

  const { rows, total } = budgetOverview(movements, budgets, month);
  const money = (v: number) => (hidden ? HIDDEN_AMOUNT : formatCOP(v));
  const editable = sameYearMonth(month, currentYearMonth());
  const catOf = (id: string) => categories.find((c) => c.id === id);
  const spentAll = rows.reduce((s, r) => s + r.paid, 0);
  const withoutLimit = categories.filter((c) => c.type === 'expense' && !rows.some((r) => r.categoryId === c.id && r.limit !== null));

  const openEditor = (categoryId: string) => {
    const c = catOf(categoryId);
    if (c && editable) setEditing(c);
  };
  const editingRow = editing ? rows.find((r) => r.categoryId === editing.id) : undefined;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
        />
        <View style={[styles.sheet, { backgroundColor: colors.ground, paddingBottom: insets.bottom + space.md }]}>
          <View style={[styles.grabber, { backgroundColor: colors.hairline }]} />
          <Text variant="title" accessibilityRole="header" style={styles.title}>
            Presupuesto de {monthLong(month.month)}
          </Text>

          <ScrollView contentContainerStyle={styles.list}>
            {/* Total: suma automática de los límites (decisión 0023). */}
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
              {total.limit > 0 ? (
                <>
                  <View style={styles.between}>
                    <Text variant="label" tone="muted">
                      Presupuesto total
                    </Text>
                    <Text variant="label" tone={total.over ? 'error' : 'income'} tabular>
                      {total.over ? `Te pasaste ${money(-total.available)}` : `Quedan ${money(total.available)}`}
                    </Text>
                  </View>
                  <Text variant="title" tabular>
                    {money(total.limit)}
                  </Text>
                  <Bar
                    paid={total.paid}
                    pending={total.pending}
                    limit={total.limit}
                    color={total.over ? colors.error : colors.ink}
                    track={colors.hairline}
                  />
                  <Text variant="caption" tone="muted" tabular>
                    Pagado {money(total.paid)}
                    {total.pending > 0 ? ` · pendiente ${money(total.pending)}` : ''}
                  </Text>
                </>
              ) : (
                <>
                  <Text variant="label" tone="muted">
                    Total gastado
                  </Text>
                  <Text variant="title" tabular>
                    {money(spentAll)}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {editable
                      ? 'Toca una categoría para ponerle un límite al mes.'
                      : 'Solo lo pagado. Los pendientes y las transferencias no cuentan.'}
                  </Text>
                </>
              )}
            </View>

            {rows.length === 0 ? (
              <Text variant="bodyRegular" tone="muted" align="center" style={styles.empty}>
                Sin gastos ni presupuestos en {monthLong(month.month)}.
              </Text>
            ) : (
              rows.map((r) => (
                <CategoryLine
                  key={r.categoryId}
                  row={r}
                  category={catOf(r.categoryId)}
                  spentAll={spentAll}
                  money={money}
                  scheme={scheme}
                  editable={editable}
                  onPress={() => openEditor(r.categoryId)}
                />
              ))
            )}

            {editable && withoutLimit.length > 0 ? (
              <Pressable
                onPress={() => setAdding(true)}
                accessibilityRole="button"
                style={[styles.add, { borderColor: colors.hairline }]}
              >
                <Icon name="plus" size={20} />
                <Text variant="body">Agregar presupuesto</Text>
              </Pressable>
            ) : null}
            {!editable ? (
              <Text variant="caption" tone="muted" align="center">
                Los límites se cambian desde el mes actual.
              </Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <TextButton label="Ver estadísticas" onPress={onOpenStats} />
          </View>
        </View>
      </View>

      <PickerSheet
        visible={adding}
        title="¿A qué categoría?"
        items={withoutLimit.map((c) => ({
          id: c.id,
          label: c.name,
          leading: <CategoryBadge icon={c.icon} tone={c.tone} />,
        }))}
        onSelect={(id) => {
          setAdding(false);
          openEditor(id);
        }}
        onClose={() => setAdding(false)}
      />

      <LimitEditor
        category={
          editing
            ? {
                id: editing.id,
                name: editing.name,
                icon: editing.icon,
                color: categoryTones[editing.tone][scheme].fg,
                limit: editingRow?.limit ?? null,
              }
            : null
        }
        month={month.month}
        onSave={setBudget}
        onClose={() => setEditing(null)}
      />
    </Modal>
  );
}

function CategoryLine({
  row,
  category,
  spentAll,
  money,
  scheme,
  editable,
  onPress,
}: {
  row: BudgetRow;
  category: Category | undefined;
  spentAll: number;
  money: (v: number) => string;
  scheme: 'light' | 'dark';
  editable: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const tone = category?.tone ?? 'pizarra';
  const name = category?.name ?? 'Sin categoría';
  const fg = categoryTones[tone][scheme].fg;
  const vivid = categoryChartColors[tone][scheme];

  const label =
    row.limit === null
      ? `${name}: ${money(row.paid)} gastado, sin límite`
      : `${name}: ${money(row.paid + row.pending)} de ${money(row.limit)}. ${row.over ? `Te pasaste ${money(-(row.available ?? 0))}` : `Quedan ${money(row.available ?? 0)}`}`;

  return (
    <Pressable
      onPress={onPress}
      disabled={!editable}
      accessibilityRole={editable ? 'button' : undefined}
      accessibilityLabel={label}
      accessibilityHint={editable ? 'Cambia el límite de esta categoría' : undefined}
      style={[styles.row, { backgroundColor: colors.surface, borderColor: row.over ? colors.error : colors.hairline }]}
    >
      <View style={styles.rowTop}>
        <View style={styles.icon}>
          <Icon name={category?.icon ?? 'circle'} size={24} color={fg} />
        </View>
        <View style={styles.flex}>
          <Text variant="body" weight="bold" numberOfLines={1}>
            {name}
          </Text>
          <Text variant="caption" tone="muted" tabular numberOfLines={1}>
            {row.limit === null
              ? `${money(row.paid)} · sin límite`
              : `${money(row.paid)} de ${money(row.limit)}${row.pending > 0 ? ` · pendiente ${money(row.pending)}` : ''}`}
          </Text>
        </View>
        {row.limit === null ? (
          <Text variant="heading" tabular style={{ color: vivid }}>
            {spentAll > 0 ? Math.round((row.paid / spentAll) * 100) : 0}%
          </Text>
        ) : (
          <View style={styles.right}>
            <Text variant="caption" tone="muted">
              {row.over ? 'Te pasaste' : 'Quedan'}
            </Text>
            <Text variant="body" weight="bold" tone={row.over ? 'error' : 'ink'} tabular>
              {money(Math.abs(row.available ?? 0))}
            </Text>
          </View>
        )}
      </View>
      {row.limit !== null ? (
        <Bar paid={row.paid} pending={row.pending} limit={row.limit} color={row.over ? colors.error : vivid} track={colors.hairline} />
      ) : null}
    </Pressable>
  );
}

/** Barra de progreso: pagado en color y pendiente en el mismo color más claro, sobre el límite. */
function Bar({ paid, pending, limit, color, track }: { paid: number; pending: number; limit: number; color: string; track: string }) {
  const base = Math.max(limit, paid + pending, 1);
  return (
    <View style={[styles.track, { backgroundColor: track }]}>
      <View style={[styles.segment, { width: `${(paid / base) * 100}%`, backgroundColor: color }]} />
      <View style={[styles.segment, { width: `${(pending / base) * 100}%`, backgroundColor: color, opacity: 0.4 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  flex: { flex: 1, gap: 2 },
  sheet: {
    maxHeight: '90%',
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: space.md },
  title: { paddingHorizontal: space.xs, marginBottom: space.sm },
  list: { gap: space.sm, paddingBottom: space.sm },
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space.lg, gap: space.xs },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  empty: { paddingVertical: space.xl },
  row: { borderRadius: radius.xl, borderWidth: 1, padding: space.md, gap: space.sm },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  icon: { width: 32, alignItems: 'center' },
  right: { alignItems: 'flex-end' },
  track: { flexDirection: 'row', height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  segment: { height: 8 },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    minHeight: 56,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  footer: { alignItems: 'center', paddingTop: space.xs },
});
