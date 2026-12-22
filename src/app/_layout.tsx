import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
  Geist_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/geist';
import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useTheme } from '@/design/theme';
import { setupNotificationHandler } from '@/features/alerts/notify';
import { ReminderScheduler } from '@/features/alerts/ReminderScheduler';
import { initBackupReminder } from '@/features/backup/backupReminderPrefs';
import { cleanupExports } from '@/features/backup/exportCsv';
import { applySavedTheme } from '@/features/prefs/themePreference';
import { DataStoreProvider } from '@/features/data/store';
import { LockGate } from '@/features/lock/LockGate';

SplashScreen.preventAutoHideAsync();

// Los avisos de LESS también se muestran con la app abierta (decisión 0025).
setupNotificationHandler();
// La apariencia elegida en Más (Sistema, Claro u Oscuro).
applySavedTheme();
// Primer día de uso y aviso de copia de seguridad cada 3 meses.
initBackupReminder();
// Los archivos exportados no se quedan en el teléfono.
cleanupExports();

export default function RootLayout() {
  const { scheme, colors } = useTheme();
  const [loaded, error] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
    Geist_800ExtraBold,
    ...Feather.font,
    ...MaterialIcons.font,
  });

  // La pantalla de inicio se mantiene hasta tener las fuentes y los datos (base cifrada abierta).
  const [dataReady, setDataReady] = useState(false);
  const onDataReady = useCallback(() => setDataReady(true), []);
  const fontsReady = loaded || !!error;

  useEffect(() => {
    if (fontsReady && dataReady) SplashScreen.hideAsync();
  }, [fontsReady, dataReady]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.ground }}>
      <LockGate>
        <ReminderScheduler />
        <DataStoreProvider onReady={onDataReady}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ground } }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="estadisticas" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="respaldo" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="categorias" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="metas" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="alertas" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="deseos" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="resumen" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="deseo/nuevo" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="deseo/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="meta/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="meta/nueva" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="meta/editar/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="categoria/nueva" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="categoria/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen
            name="registrar/gasto"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="registrar/ingreso"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen name="cuenta/nueva" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="cuenta/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="movimiento/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="transferencia/nueva" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="transferencia/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        </Stack>
        </DataStoreProvider>
      </LockGate>
    </GestureHandlerRootView>
  );
}
