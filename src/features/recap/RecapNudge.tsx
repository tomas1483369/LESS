import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useMMKVString } from 'react-native-mmkv';

import { TextButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { monthLong } from '@/domain/dates';
import { useDataStore } from '@/features/data/store';

import { defaultRecapPeriod } from './RecapScreen';

/** En la primera semana del mes, invita a ver el resumen del mes que cerró (en enero, también el del año). */
export function RecapNudge() {
  const { colors } = useTheme();
  const { movements } = useDataStore();
  const [dismissed, setDismissed] = useMMKVString('recap.dismissed');
  const p = defaultRecapPeriod();
  if (p.kind !== 'month' || new Date().getDate() > 7) return null;
  const key = `${p.year}-${p.month}`;
  const prefix = `${p.year}-${String(p.month + 1).padStart(2, '0')}-`;
  if (dismissed === key || !movements.some((m) => m.date.startsWith(prefix))) return null;
  const yearToo = p.month === 11;
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
      <Icon name="bar-chart-2" size={20} />
      <View style={styles.text}>
        <Text variant="body">
          Tu resumen de {monthLong(p.month)} está listo{yearToo ? `, y el de ${p.year}` : ''}
        </Text>
        <View style={styles.actions}>
          <TextButton label="Ver resumen" onPress={() => router.push('/resumen')} />
          {yearToo ? <TextButton label={`Ver ${p.year}`} onPress={() => router.push('/resumen?kind=year')} /> : null}
          <TextButton label="Ocultar" onPress={() => setDismissed(key)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: space.md, padding: space.lg, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, marginTop: space.md },
  text: { flex: 1, gap: space.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.lg },
});
