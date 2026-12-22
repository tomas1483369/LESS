import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TextButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';

import { useBackupReminder } from './backupReminderPrefs';

/** Aviso en Inicio cuando hace 3 meses o más que no hay copia de seguridad (o nunca la hubo). */
export function BackupNudge() {
  const { colors } = useTheme();
  const { due, daysSince, snooze } = useBackupReminder();
  if (!due) return null;
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]} accessibilityRole="summary">
      <Icon name="download" size={20} />
      <View style={styles.text}>
        <Text variant="body">Haz una copia de seguridad</Text>
        <Text variant="caption" tone="muted">
          {daysSince === null
            ? 'Aún no tienes ninguna. Tus datos solo viven en este teléfono.'
            : `La última fue hace ${daysSince} días. Tus datos solo viven en este teléfono.`}
        </Text>
        <View style={styles.actions}>
          <TextButton label="Hacer copia" onPress={() => router.push('/respaldo')} />
          <TextButton label="Más tarde" onPress={snooze} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: space.md,
  },
  text: { flex: 1, gap: space.xxs },
  actions: { flexDirection: 'row', gap: space.lg, marginTop: space.xs },
});
