import { useMMKVBoolean } from 'react-native-mmkv';

/** Preferencia «bloqueo con huella» (decisión 0018). En MMKV: es una preferencia, no un dato financiero. */
export function useAppLock(): [enabled: boolean, setEnabled: (v: boolean) => void] {
  const [enabled, setEnabled] = useMMKVBoolean('prefs.appLock');
  return [enabled ?? false, (v: boolean) => setEnabled(v)];
}
