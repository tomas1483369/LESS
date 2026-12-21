import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categoryChartColors, categoryTones, radius, space } from '@/design/tokens';
import { monthLong, type YearMonth } from '@/domain/dates';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { totalsByCategory } from '@/domain/stats';
import { useDataStore } from '@/features/data/store';

type Props = {
  visible: boolean;
  month: YearMonth;
  hidden: boolean;
  onClose: () => void;
  onOpenStats: () => void;
};

/**
 * Hoja del Inicio con los gastos del mes por categoría, al estilo de la hoja «Budget» de Budge: cada fila
 * se rellena según cuánto pesa la categoría en el total. Más adelante será la base de los presupuestos.
 */
export function ExpensesSheet({ visible, month, hidden, onClose, onOpenStats }: Props) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { movements, categories } = useDataStore();
  const { total, rows } = totalsByCategory(movements, month, 'expense');
  const money = (v: number) => (hidden ? HIDDEN_AMOUNT : formatCOP(v));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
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
            Gastos de {monthLong(month.month)}
          </Text>

          <View style={[styles.totalCard, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text variant="label" tone="muted">
              Total gastado
            </Text>
            <Text variant="title" tabular>
              {money(total)}
            </Text>
            <Text variant="caption" tone="muted">
              Solo lo pagado. Los pendientes y las transferencias no cuentan.
            </Text>
          </View>

          <ScrollView contentContainerStyle={styles.list}>
            {rows.length === 0 ? (
              <Text variant="bodyRegular" tone="muted" align="center" style={styles.empty}>
                Sin gastos pagados en {monthLong(month.month)}.
              </Text>
            ) : (
              rows.map((r) => {
                const c = categories.find((x) => x.id === r.categoryId);
                const tone = c?.tone ?? 'pizarra';
                const percent = Math.round(r.share * 100);
                return (
                  <View
                    key={r.categoryId}
                    style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.hairline }]}
                    accessible
                    accessibilityLabel={`${c?.name ?? 'Sin categoría'}: ${money(r.amount)}, ${percent} por ciento del total`}
                  >
                    {/* Relleno proporcional a la parte del total, en el tono de la categoría. */}
                    <View
                      style={[
                        styles.fill,
                        { width: `${Math.max(r.share * 100, 3)}%`, backgroundColor: categoryTones[tone][scheme].bg },
                      ]}
                    />
                    <View style={styles.icon}>
                      <Icon name={c?.icon ?? 'circle'} size={26} color={categoryTones[tone][scheme].fg} />
                    </View>
                    <View style={styles.flex}>
                      <Text variant="body" weight="bold" numberOfLines={1}>
                        {c?.name ?? 'Sin categoría'}
                      </Text>
                      <Text variant="body" tabular>
                        {money(r.amount)}
                      </Text>
                    </View>
                    <Text variant="heading" tabular style={{ color: categoryChartColors[tone][scheme] }}>
                      {percent}%
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>

          <View style={styles.footer}>
            <TextButton label="Ver estadísticas" onPress={onOpenStats} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  flex: { flex: 1, gap: 2 },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
  },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: space.md },
  title: { paddingHorizontal: space.xs, marginBottom: space.sm },
  totalCard: {
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.lg,
    gap: 2,
    marginBottom: space.md,
  },
  list: { gap: space.sm, paddingBottom: space.sm },
  empty: { paddingVertical: space.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 76,
    paddingHorizontal: space.md,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  icon: { width: 40, alignItems: 'center' },
  footer: { alignItems: 'center', paddingTop: space.xs },
});
