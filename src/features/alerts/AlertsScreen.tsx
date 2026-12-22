import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton, TextButton } from '@/design/components/Buttons';
import { Icon, type IconName } from '@/design/components/Icon';
import { PickerSheet } from '@/design/components/PickerSheet';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { useGoBack } from '@/features/navigation/useGoBack';

import {
  askNotificationPermission,
  notificationsAllowed,
  notificationsAvailable,
  notifyNow,
  scheduleDailyReminder,
  scheduleRecapReminders,
} from './notify';
import { useAlertPrefs } from './prefs';

const HOURS = [7, 8, 12, 13, 18, 19, 20, 21, 22];
const hourLabel = (h: number, m = 0) => {
  const suffix = h < 12 ? 'a. m.' : 'p. m.';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
};

/** Configuración de las alertas de gasto (decisión 0025). Todo se calcula en el teléfono. */
export function AlertsScreen() {
  const goBack = useGoBack('/mas');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const prefs = useAlertPrefs();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [timeOpen, setTimeOpen] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    void notificationsAllowed().then(setAllowed);
  }, []);

  // El recordatorio diario se reprograma cuando cambia el interruptor, la hora o el permiso.
  const { reminder, hour, minute } = prefs;
  useEffect(() => {
    if (allowed === null) return;
    void scheduleDailyReminder(reminder && allowed ? { hour, minute } : null);
  }, [reminder, hour, minute, allowed]);
  // También al dar el permiso aquí, sin esperar a reabrir LESS.
  const { recap } = prefs;
  useEffect(() => {
    if (allowed === null) return;
    void scheduleRecapReminders(recap && allowed).catch(() => undefined);
  }, [recap, allowed]);

  const ask = async () => {
    const ok = await askNotificationPermission();
    setAllowed(ok);
    setNote(ok ? null : 'Android no dio el permiso. Puedes activarlo en Ajustes → Aplicaciones → LESS → Notificaciones.');
  };

  const rows: { icon: IconName; title: string; detail: string; value: boolean; set: (v: boolean) => void }[] = [
    {
      icon: 'pie-chart',
      title: 'Presupuestos',
      detail: 'Cuando una categoría llega al 80 % de su límite y cuando lo pasa',
      value: prefs.budget,
      set: prefs.setBudget,
    },
    {
      icon: 'trending-up',
      title: 'Gastando más rápido de lo normal',
      detail: 'Si a esta altura del mes llevas bastante más que en los meses anteriores',
      value: prefs.pace,
      set: prefs.setPace,
    },
    {
      icon: 'arrow-up-right',
      title: 'Gasto grande',
      detail: 'Un gasto muy por encima de lo que sueles gastar en esa categoría',
      value: prefs.big,
      set: prefs.setBig,
    },
    {
      icon: 'clock',
      title: 'Recordatorio diario',
      detail: `«¿Registraste tus gastos de hoy?» a las ${hourLabel(prefs.hour, prefs.minute)}`,
      value: prefs.reminder,
      set: prefs.setReminder,
    },
    {
      icon: 'bar-chart-2',
      title: 'Resumen del mes y del año',
      detail: 'El día 1 de cada mes (y el 1 de enero, el del año)',
      value: prefs.recap,
      set: prefs.setRecap,
    },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => goBack()} />
        <Text variant="title" accessibilityRole="header" style={styles.flex}>
          Alertas de gasto
        </Text>
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        {!notificationsAvailable ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text variant="body" weight="bold">
              Falta actualizar LESS
            </Text>
            <Text variant="bodyRegular" tone="muted">
              Esta versión instalada no trae notificaciones. Llegan con la próxima instalación de LESS.
            </Text>
          </View>
        ) : allowed === false ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
            <Text variant="body" weight="bold">
              Permite las notificaciones
            </Text>
            <Text variant="bodyRegular" tone="muted">
              Sin permiso, LESS te avisa solo con un mensaje breve mientras la usas. Las notificaciones se generan en tu teléfono:
              nada se envía a internet.
            </Text>
            <PrimaryButton label="Permitir notificaciones" onPress={() => void ask()} />
          </View>
        ) : null}
        {note ? (
          <Text variant="caption" tone="error" accessibilityLiveRegion="polite">
            {note}
          </Text>
        ) : null}

        {rows.map((r) => (
          <View key={r.title} style={[styles.row, { borderBottomColor: colors.hairline }]}>
            <Icon name={r.icon} size={22} />
            <View style={styles.flex}>
              <Text variant="body">{r.title}</Text>
              <Text variant="caption" tone="muted">
                {r.detail}
              </Text>
            </View>
            <Switch
              value={r.value}
              onValueChange={r.set}
              accessibilityLabel={r.title}
              trackColor={{ false: colors.hairline, true: colors.action }}
              thumbColor="#FFFFFF"
            />
          </View>
        ))}
        {prefs.reminder ? (
          <View style={styles.inline}>
            <TextButton label={`Cambiar hora del recordatorio (${hourLabel(prefs.hour, prefs.minute)})`} onPress={() => setTimeOpen(true)} />
          </View>
        ) : null}

        {notificationsAvailable && allowed ? (
          <View style={styles.inline}>
            <TextButton
              label="Probar un aviso"
              onPress={() => void notifyNow('Así se ve un aviso de LESS', 'Te avisaremos cuando estés gastando mucho.')}
            />
          </View>
        ) : null}

        <Text variant="caption" tone="muted">
          Los avisos de presupuesto y de ritmo salen una sola vez por mes. LESS revisa al registrar cada gasto; nada se calcula
          fuera de tu teléfono.
        </Text>
      </ScrollView>

      <PickerSheet
        visible={timeOpen}
        title="Hora del recordatorio"
        items={HOURS.map((h) => ({
          id: String(h),
          label: hourLabel(h),
          leading: <Icon name="clock" size={22} />,
        }))}
        selectedId={String(prefs.hour)}
        onSelect={(id) => prefs.setTime(Number(id), 0)}
        onClose={() => setTimeOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, gap: 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 56 },
  body: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.sm },
  card: { borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, padding: space.lg, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 72, borderBottomWidth: StyleSheet.hairlineWidth },
  inline: { alignItems: 'flex-start', paddingVertical: space.xs },
});
