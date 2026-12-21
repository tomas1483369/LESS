import { useMMKVBoolean } from 'react-native-mmkv';

/** Preferencia «mostrar la dona» de cada sección de Estadísticas. Preferencia de interfaz en MMKV (decisión 0007). */
export function useShowStatsChart(kind: 'expense' | 'income'): [shown: boolean, toggle: () => void] {
  const [hidden, setHidden] = useMMKVBoolean(`prefs.hideStatsChart.${kind}`);
  return [!(hidden ?? false), () => setHidden((h) => !h)];
}
