import { Appearance } from 'react-native';
import { createMMKV, useMMKVString } from 'react-native-mmkv';

/** Apariencia elegida en Más: seguir al sistema, o forzar claro u oscuro. Preferencia de interfaz en MMKV. */
export type ThemePreference = 'system' | 'light' | 'dark';

const KEY = 'prefs.theme';

function apply(pref: ThemePreference): void {
  // Cambia también el teclado y los cuadros del sistema, no solo los colores de LESS.
  Appearance.setColorScheme(pref === 'system' ? 'unspecified' : pref);
}

/** Aplica la apariencia guardada; se llama una vez al arrancar. */
export function applySavedTheme(): void {
  const saved = createMMKV().getString(KEY);
  if (saved === 'light' || saved === 'dark') apply(saved);
}

export function useThemePreference(): [ThemePreference, (p: ThemePreference) => void] {
  const [value, setValue] = useMMKVString(KEY);
  const pref: ThemePreference = value === 'light' || value === 'dark' ? value : 'system';
  return [
    pref,
    (p) => {
      setValue(p);
      apply(p);
    },
  ];
}
