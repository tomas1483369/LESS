import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton, PrimaryButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { formatCOP, HIDDEN_AMOUNT } from '@/domain/money';
import { useDataStore, type Wish } from '@/features/data/store';
import { useGoBack } from '@/features/navigation/useGoBack';
import { useHideBalances } from '@/features/prefs/useHideBalances';

type Tab = 'wanted' | 'bought';

/** Días desde una fecha ISO hasta hoy. */
export function daysSince(iso: string, today: Date = new Date()): number {
  const d = new Date(iso);
  const a = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const b = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

function waitedLabel(days: number): string {
  if (days === 0) return 'Lo agregaste hoy';
  if (days === 1) return 'Lo agregaste ayer';
  return `Lo estás pensando hace ${days} días`;
}

/** Lista de deseos (decisiones 0027 y 0028): lo que quieres comprar, con foto, precio y enlace. No afecta saldos. */
export function WishesScreen() {
  const router = useRouter();
  const goBack = useGoBack('/mas');
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { wishes } = useDataStore();
  const [hidden] = useHideBalances();
  const [tab, setTab] = useState<Tab>('wanted');
  const money = (v: number) => (hidden ? HIDDEN_AMOUNT : formatCOP(v));

  const wanted = wishes.filter((w) => w.status === 'wanted');
  // «Ya no lo quiero» se quitó (decisión 0028): lo que no se quiere se borra.
  const bought = wishes.filter((w) => w.status === 'bought');
  const shown = tab === 'wanted' ? wanted : bought;
  const total = wanted.reduce((s, w) => s + (w.price ?? 0), 0);

  return (
    <View style={[styles.screen, { backgroundColor: colors.ground, paddingTop: insets.top + space.xs }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Volver" onPress={() => goBack()} />
        <Text variant="title" accessibilityRole="header" style={styles.flex}>
          Lista de deseos
        </Text>
        <IconButton icon="plus" label="Agregar deseo" onPress={() => router.push('/deseo/nuevo')} />
      </View>

      <View style={[styles.segment, { backgroundColor: colors.surface, borderColor: colors.hairline }]} accessibilityRole="tablist">
        {(['wanted', 'bought'] as const).map((k) => {
          const on = k === tab;
          return (
            <Pressable
              key={k}
              onPress={() => setTab(k)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={[styles.segmentItem, on && { backgroundColor: colors.selected }]}
            >
              <Text variant="label" style={{ color: on ? colors.onSelected : colors.inkMuted }}>
                {k === 'wanted' ? `Quiero (${wanted.length})` : `Comprados (${bought.length})`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + space.xxxl }]}>
        {tab === 'wanted' && wanted.length > 0 && total > 0 ? (
          <Text variant="caption" tone="muted">
            Si compraras todo: {money(total)}. Darte unos días antes de comprar ayuda a saber si de verdad lo quieres.
          </Text>
        ) : null}

        {shown.length === 0 ? (
          <View style={styles.empty}>
            <Text variant="heading" align="center">
              {tab === 'wanted' ? '¿Qué te gustaría comprar?' : 'Aún no has comprado ninguno'}
            </Text>
            <Text variant="bodyRegular" tone="muted" align="center">
              {tab === 'wanted'
                ? 'Guárdalo aquí en vez de comprarlo de una: con una foto, el precio que viste y el enlace de la tienda. No afecta tus saldos. Si en unos días aún lo quieres, cómpralo tranquilo.'
                : 'Cuando compres algo de tu lista y toques «Lo compré», aparece aquí.'}
            </Text>
            {tab === 'wanted' ? <PrimaryButton label="Agregar mi primer deseo" onPress={() => router.push('/deseo/nuevo')} /> : null}
          </View>
        ) : (
          shown.map((w) => <WishCard key={w.id} wish={w} money={money} />)
        )}
      </ScrollView>
    </View>
  );
}

function WishCard({ wish, money }: { wish: Wish; money: (v: number) => string }) {
  const router = useRouter();
  const { colors } = useTheme();
  const status =
    wish.status === 'bought' ? 'Lo compraste' : wish.status === 'dropped' ? 'Ya no lo quieres' : waitedLabel(daysSince(wish.createdAt));

  return (
    <Pressable
      onPress={() => router.push({ pathname: '/deseo/[id]', params: { id: wish.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${wish.name}${wish.price !== null ? `, ${money(wish.price)}` : ''}. ${status}`}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: colors.hairline }, pressed && styles.pressed]}
    >
      {wish.image ? (
        <Image source={{ uri: wish.image }} style={[styles.thumb, wish.status !== 'wanted' && styles.faded]} accessibilityIgnoresInvertColors />
      ) : (
        <View style={[styles.thumb, styles.noThumb, { backgroundColor: colors.selected }]}>
          <Icon name="gift" size={28} color={colors.onSelected} />
        </View>
      )}
      <View style={styles.flex}>
        <Text variant="body" weight="bold" numberOfLines={2}>
          {wish.name}
        </Text>
        {wish.price !== null ? (
          <Text variant="body" tabular>
            {money(wish.price)}
          </Text>
        ) : null}
        <Text variant="caption" tone={wish.status === 'bought' ? 'income' : 'muted'}>
          {status}
        </Text>
      </View>
      {wish.url ? (
        <IconButton icon="external-link" label="Abrir el enlace" onPress={() => void Linking.openURL(wish.url ?? '')} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, gap: 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, minHeight: 56 },
  segment: {
    flexDirection: 'row',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 4,
    marginHorizontal: space.lg,
    marginTop: space.xs,
  },
  segmentItem: { flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: space.lg, paddingTop: space.md, gap: space.sm },
  empty: { gap: space.md, paddingTop: space.xxl, paddingHorizontal: space.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
  },
  thumb: { width: 72, height: 72, borderRadius: radius.lg },
  noThumb: { alignItems: 'center', justifyContent: 'center' },
  faded: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
});
