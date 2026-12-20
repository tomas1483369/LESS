// Muestra TEMPORAL de los diseños de tarjeta para elegir en el teléfono.
// Se abre con el enlace less://tarjetas y se retira al fijar los diseños (odd/tasks/arte-tarjetas.md).
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountCard } from '@/design/components/AccountCard';
import { IconButton } from '@/design/components/Buttons';
import { Text } from '@/design/components/Text';
import { cardArtFamilies, cardArts } from '@/design/cardArt';
import { useTheme } from '@/design/theme';
import { space, type AccountInk } from '@/design/tokens';

const samples: Record<string, { name: string; kind: string; balance: number; ink: AccountInk }> = {
  Nequi: { name: 'Nequi', kind: 'Billetera digital', balance: 412_300, ink: 'violeta' },
  Bancolombia: { name: 'Bancolombia', kind: 'Cuenta de ahorros', balance: 2_870_350, ink: 'naranja' },
  Nu: { name: 'Nu', kind: 'Cuenta Nu', balance: 1_150_000, ink: 'violeta' },
  Davivienda: { name: 'Davivienda', kind: 'Cuenta de ahorros', balance: 640_000, ink: 'rojo' },
  Efectivo: { name: 'Efectivo', kind: 'En la billetera', balance: 200_000, ink: 'ocre' },
  'Otras cuentas': { name: 'Ahorro viaje', kind: 'Bolsillo', balance: 950_000, ink: 'acero' },
};
const families = cardArtFamilies.map((f) => ({ title: f.family, keys: f.keys, ...samples[f.family] }));


export default function CardShowcase() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => router.back()} />
        <Text variant="title" accessibilityRole="header">
          Diseños de tarjeta
        </Text>
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxxl }]}>
        {families.map((f) => (
          <View key={f.title} style={styles.family}>
            <Text variant="heading" accessibilityRole="header">
              {f.title}
            </Text>
            {f.keys.map((key, i) => (
              <View key={key} style={styles.variant}>
                <Text variant="label" tone="muted">
                  {f.keys.length > 1 ? `${i + 1}. ` : ''}
                  {cardArts[key].family} · {cardArts[key].label}
                </Text>
                <AccountCard name={f.name} kind={f.kind} balance={f.balance} ink={f.ink} art={key} size="full" />
                <View style={styles.small}>
                  <View style={styles.stacked}>
                    <AccountCard name={f.name} kind={f.kind} balance={f.balance} ink={f.ink} art={key} size="stacked" />
                  </View>
                  <View style={styles.compact}>
                    <AccountCard name={f.name} kind={f.kind} balance={f.balance} ink={f.ink} art={key} size="compact" />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 56 },
  content: { paddingHorizontal: space.lg, gap: space.xxl },
  family: { gap: space.lg },
  variant: { gap: space.sm },
  small: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  stacked: { flex: 2 },
  compact: { flex: 1 },
});
