import { useMMKVBoolean } from 'react-native-mmkv';

export type StatsSection = 'evolution' | 'expense' | 'income' | 'flow';

/** Si una sección de Estadísticas está plegada. Preferencia de interfaz en MMKV (decisión 0007). */
export function useStatsCollapsed(section: StatsSection): [collapsed: boolean, toggle: () => void] {
  const [collapsed, setCollapsed] = useMMKVBoolean(`prefs.stats.collapsed.${section}`);
  return [collapsed ?? false, () => setCollapsed((c) => !c)];
}
