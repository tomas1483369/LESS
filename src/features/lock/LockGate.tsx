import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Image, Modal, StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/design/components/Buttons';
import { Text } from '@/design/components/Text';
import { useTheme } from '@/design/theme';
import { radius, space } from '@/design/tokens';
import { shouldLock } from '@/domain/lock';
import { useAppLock } from '@/features/prefs/useAppLock';

import { authenticate } from './auth';

const logo = require('../../../assets/images/icon.png');

/**
 * Tapa la app con una pantalla de bloqueo al abrirla y al volver tras 30 s o más fuera,
 * si el bloqueo está activado (decisión 0018). Mientras está bloqueada no se ven montos.
 */
export function LockGate({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const [enabled] = useAppLock();
  const [locked, setLocked] = useState(() => shouldLock({ enabled, event: 'launch' }));
  const leftAt = useRef<number | undefined>(undefined);
  // Tapa mientras la app no está en primer plano: oculta los montos en la vista de apps recientes.
  const [covered, setCovered] = useState(false);
  // El diálogo de huella o la pantalla de PIN sacan la app de primer plano: eso no debe volver a bloquear.
  const authenticating = useRef(false);

  const unlock = useCallback(async () => {
    if (authenticating.current) return;
    authenticating.current = true;
    try {
      if (await authenticate('Desbloquear LESS')) setLocked(false);
    } finally {
      authenticating.current = false;
    }
  }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (authenticating.current) return;
      if (state === 'background' || state === 'inactive') {
        if (state === 'background') leftAt.current = Date.now();
        if (enabled) setCovered(true);
      } else if (state === 'active') {
        setCovered(false);
        const awayMs = leftAt.current === undefined ? 0 : Date.now() - leftAt.current;
        leftAt.current = undefined;
        if (shouldLock({ enabled, event: 'resume', awayMs })) setLocked(true);
      }
    });
    return () => sub.remove();
  }, [enabled]);

  // Al aparecer la pantalla de bloqueo, pedir la huella de una vez.
  useEffect(() => {
    if (locked) void unlock();
  }, [locked, unlock]);

  // Si el bloqueo se desactiva, no queda nada que tapar.
  const showLock = locked && enabled;

  return (
    <View style={styles.root}>
      {children}
      {covered && !showLock ? <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.ground }]} /> : null}
      {/* Un Modal propio queda por encima de las hojas y pantallas modales abiertas. */}
      <Modal
        visible={showLock}
        animationType="fade"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => undefined}
      >
        <View style={[styles.lock, { backgroundColor: colors.ground }]} accessibilityViewIsModal>
          <Image source={logo} style={styles.logo} accessibilityIgnoresInvertColors />
          <Text variant="title" align="center">
            LESS está bloqueada
          </Text>
          <Text variant="bodyRegular" tone="muted" align="center">
            Usa tu huella, tu rostro o el PIN del teléfono.
          </Text>
          <View style={styles.button}>
            <PrimaryButton label="Desbloquear" onPress={() => void unlock()} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  lock: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xxl },
  logo: { width: 88, height: 88, borderRadius: radius.xl, marginBottom: space.md },
  button: { alignSelf: 'stretch', marginTop: space.lg },
});
