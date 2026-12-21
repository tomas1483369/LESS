import { useMMKVBoolean } from 'react-native-mmkv';

/** Preferencia «mostrar la dona» en Estadísticas. Preferencia de interfaz en MMKV (decisión 0007). */
export function useShowStatsChart(): [shown: boolean, toggle: () => void] {
  const [hidden, setHidden] = useMMKVBoolean('prefs.hideStatsChart');
  return [!(hidden ?? false), () => setHidden((h) => !h)];
}
