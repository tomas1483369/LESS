import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { CategoryBadge } from '@/design/components/CategoryBadge';
import { ConfirmSheet } from '@/design/components/ConfirmSheet';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { categorySolid, radius, space } from '@/design/tokens';
import { dayLabel } from '@/domain/dates';
import { goalProgress, goalSaved } from '@/domain/goals';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { useDataStore, type GoalContribution } from '@/features/data/store';
import { useGoBack } from '@/features/navigation/useGoBack';
import { useHideBalances } from '@/features/prefs/useHideBalances';
import { hapticSuccess } from '@/design/haptics';

import { AmountSheet } from './AmountSheet';
import { formatDeadline, goalStatusLine } from './status';

/** Una meta: anillo de progreso, aportar o retirar, y la lista de movimientos de la meta. */
export function GoalDetail({ goalId }: { goalId: string }) {
  const router = useRouter();
  const goBack = useGoBack('/metas');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { goals, goalContributions, addContribution, removeContribution } = useDataStore();
  const [hidden] = useHideBalances();
  const [sheet, setSheet] = useState<'add' | 'withdraw' | null>(null);
  const [toRemove, setToRemove] = useState<GoalContribution | null>(null);
  const [removeNote, setRemoveNote] = useState<string | null>(null);
  const money = (v: number, sign: 'auto' | 'always' = 'auto') => (hidden ? HIDDEN_AMOUNT : formatCOP(v, sign));

  const goal = goals.find((g) => g.id === goalId);
  if (!goal) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.ground }]}>
        <Text variant="body">Esta meta ya no existe.</Text>
        <TextButton label="Volver" onPress={() => goBack()} />
      </View>
    );
  }

  const history = goalContributions.filter((c) => c.goalId === goal.id);
  const p = goalProgress(goal.target, goalSaved(history), goal.deadline);
  const color = p.done ? colors.income : categorySolid[goal.tone].bg;

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => goBack()} />
        <Text variant="heading" accessibilityRole="header" numberOfLines={1} style={styles.flex}>
          {goal.name}
        </Text>
        <TextButton label="Editar" onPress={() => router.push({ pathname: '/meta/editar/[id]', params: { id: goal.id } })} />
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        <View
          style={styles.ringBox}
          accessible
          accessibilityLabel={`${p.percent} por ciento. Llevas ${money(p.saved)} de ${money(goal.target)}.`}
        >
          <Ring percent={p.percent} color={color} track={colors.hairline} />
          <View style={styles.ringCenter} pointerEvents="none">
            <CategoryBadge icon={goal.icon} tone={goal.tone} size={44} />
            <Text variant="title" tabular style={{ color }}>
              {p.percent}%
            </Text>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
          <Line label="Llevas" value={money(p.saved)} bold />
          <Line label="Meta" value={money(goal.target)} />
          <Line label="Faltan" value={money(p.remaining)} />
          {goal.deadline ? <Line label="Fecha límite" value={formatDeadline(goal.deadline)} /> : null}
          <View style={[styles.divider, { backgroundColor: colors.hairline }]} />
          <Text variant="body" tone={p.done ? 'income' : p.overdue ? 'error' : 'ink'}>
            {goalStatusLine(p, goal.deadline, (v) => money(v))}
          </Text>
        </View>

        <View style={styles.actions}>
          <View style={styles.flex}>
            <PrimaryButton label="Agregar ahorro" onPress={() => setSheet('add')} />
          </View>
          {p.saved > 0 ? <TextButton label="Retirar" onPress={() => setSheet('withdraw')} /> : null}
        </View>
        <Text variant="caption" tone="muted">
          Es un registro aparte: aportar o retirar no cambia el saldo de tus cuentas.
        </Text>

        <Text variant="heading" accessibilityRole="header" style={styles.section}>
          Historial
        </Text>
        {history.length === 0 ? (
          <Text variant="bodyRegular" tone="muted">
            Aún no has agregado ahorro a esta meta.
          </Text>
        ) : (
          history.map((c) => (
            <Pressable
              key={c.id}
              onLongPress={() => setToRemove(c)}
              accessibilityRole="button"
              accessibilityLabel={`${c.amount > 0 ? 'Aporte' : 'Retiro'} de ${money(Math.abs(c.amount))}, ${dayLabel(c.date)}${c.note ? `, ${c.note}` : ''}`}
              accessibilityHint="Mantén presionado para borrarlo"
              style={[styles.row, { borderBottomColor: colors.hairline }]}
            >
              <Icon name={c.amount > 0 ? 'plus' : 'arrow-up-right'} size={20} color={c.amount > 0 ? colors.income : colors.inkMuted} />
              <View style={styles.flex}>
                <Text variant="body">{c.note || (c.amount > 0 ? 'Aporte' : 'Retiro')}</Text>
                <Text variant="caption" tone="muted">
                  {dayLabel(c.date)}
                </Text>
              </View>
              <Text variant="body" weight="bold" tabular tone={c.amount > 0 ? 'income' : 'ink'}>
                {money(c.amount, 'always')}
              </Text>
            </Pressable>
          ))
        )}
        {removeNote ? (
          <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
            {removeNote}
          </Text>
        ) : history.length > 0 ? (
          <Text variant="caption" tone="muted">
            Mantén presionado un movimiento para borrarlo.
          </Text>
        ) : null}
      </ScrollView>

      <AmountSheet
        visible={sheet === 'add'}
        title="Agregar ahorro"
        hint={p.perMonth ? `Para llegar a tiempo: ${money(p.perMonth)} al mes.` : undefined}
        actionLabel="Agregar"
        onSave={(pesos, note) => {
          addContribution(goal.id, pesos, note);
          hapticSuccess();
        }}
        onClose={() => setSheet(null)}
      />
      <AmountSheet
        visible={sheet === 'withdraw'}
        title="Retirar de la meta"
        hint={`Llevas ${money(p.saved)}.`}
        actionLabel="Retirar"
        max={p.saved}
        onSave={(pesos, note) => addContribution(goal.id, -pesos, note)}
        onClose={() => setSheet(null)}
      />
      <ConfirmSheet
        visible={toRemove !== null}
        title="¿Borrar este movimiento?"
        message={toRemove ? `${toRemove.amount > 0 ? 'Aporte' : 'Retiro'} de ${money(Math.abs(toRemove.amount))}. La meta se recalcula sin él.` : ''}
        confirmLabel="Borrar"
        destructive
        onConfirm={() => {
          if (toRemove) {
            // Si sin este movimiento los retiros superan a los aportes, la meta quedaría en negativo.
            const rest = history.filter((c) => c.id !== toRemove.id).reduce((s, c) => s + c.amount, 0);
            if (rest < 0) {
              setRemoveNote('No se puede borrar este aporte: quedarían más retiros que aportes. Borra antes el retiro.');
            } else {
              removeContribution(toRemove.id);
              setRemoveNote(null);
            }
          }
          setToRemove(null);
        }}
        onClose={() => setToRemove(null)}
      />
    </View>
  );
}

function Ring({ percent, color, track }: { percent: number; color: string; track: string }) {
  const size = 200;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${(c * percent) / 100} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}

function Line({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.line}>
      <Text variant="body" tone="muted" style={styles.flex}>
        {label}
      </Text>
      <Text variant="body" weight={bold ? 'bold' : undefined} tabular>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.md },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 56 },
  body: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.md },
  ringBox: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: space.sm },
  ringCenter: { position: 'absolute', alignItems: 'center', gap: space.xs },
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space.lg, gap: space.xs },
  line: { flexDirection: 'row', alignItems: 'center' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: space.xs },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  section: { marginTop: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 60, borderBottomWidth: StyleSheet.hairlineWidth },
});
