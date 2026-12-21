import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { TextButton } from '@/design/components/Buttons';
import { Icon } from '@/design/components/Icon';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { space } from '@/design/tokens';

type State =
  | { kind: 'idle' }
  | { kind: 'busy'; text: string }
  | { kind: 'done'; text: string }
  | { kind: 'error'; text: string };

const dateShort = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });

/**
 * Buscar actualizaciones a mano (decisión 0020): LESS nunca se conecta sola; solo cuando
 * el usuario toca «Buscar actualización». Si hay una, la descarga y reinicia la app.
 */
export function UpdatesRow() {
  const { colors } = useTheme();
  const [state, setState] = useState<State>({ kind: 'idle' });

  const version = Constants.expoConfig?.version ?? '—';
  // Qué corre ahora: la versión instalada tal cual, o una actualización descargada (con fecha y código corto).
  const installed =
    !Updates.isEnabled || __DEV__
      ? ''
      : Updates.isEmbeddedLaunch
        ? ' · sin actualizaciones descargadas'
        : ` · actualización del ${Updates.createdAt ? dateShort.format(Updates.createdAt) : '—'} (${(Updates.updateId ?? '').slice(0, 7)})`;

  const check = async () => {
    if (!Updates.isEnabled || __DEV__) {
      setState({ kind: 'error', text: 'Solo funciona en la versión instalada de LESS, no en la de desarrollo.' });
      return;
    }
    try {
      setState({ kind: 'busy', text: 'Buscando…' });
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) {
        setState({ kind: 'done', text: 'Tienes la versión más reciente.' });
        return;
      }
      setState({ kind: 'busy', text: 'Descargando la actualización…' });
      await Updates.fetchUpdateAsync();
      setState({ kind: 'busy', text: 'Reiniciando LESS…' });
      await Updates.reloadAsync();
    } catch {
      setState({ kind: 'error', text: 'No se pudo buscar la actualización. Revisa tu conexión e intenta de nuevo.' });
    }
  };

  return (
    <View style={[styles.row, { borderBottomColor: colors.hairline }]}>
      <Icon name="refresh-cw" size={20} />
      <View style={styles.text}>
        <Text variant="body">Actualizaciones</Text>
        <Text variant="caption" tone="muted">
          Versión {version}
          {installed}
        </Text>
        {state.kind !== 'idle' ? (
          <Text variant="caption" tone={state.kind === 'error' ? 'error' : 'muted'} accessibilityLiveRegion="polite">
            {state.text}
          </Text>
        ) : null}
      </View>
      {state.kind === 'busy' ? (
        <ActivityIndicator color={colors.ink} />
      ) : (
        <TextButton label="Buscar" onPress={() => void check()} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingHorizontal: space.xs,
    paddingVertical: space.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 2 },
});
