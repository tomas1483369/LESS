import { useMMKVBoolean } from 'react-native-mmkv';

/**
 * Preferencia «ocultar montos» (el ojito del saldo). Se guarda en MMKV: es una
 * preferencia de interfaz, nunca un dato financiero (decisión 0007).
 */
export function useHideBalances(): [hidden: boolean, toggle: () => void] {
  const [hidden, setHidden] = useMMKVBoolean('prefs.hideBalances');
  return [hidden ?? false, () => setHidden((h) => !h)];
}
