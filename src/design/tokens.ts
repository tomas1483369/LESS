// Tokens del design system de LESS — dirección «Billete colombiano» con colores de Google Material (en evaluación).
// Superficies neutras de papel polímero y una tinta por cuenta, como las denominaciones.
// Los componentes leen siempre los roles de `useTheme()`, nunca un hex suelto.

export type ColorScheme = 'light' | 'dark';

export type Palette = {
  /** Fondo de la app (papel polímero). */
  ground: string;
  /** Superficie de campo (saldo, hojas, barra). */
  surface: string;
  /** Superficie que sube un nivel (controles sobre `surface`). */
  surfaceRaised: string;
  /** Texto y tinta principal. */
  ink: string;
  /** Texto secundario; cumple 4.5:1 sobre `ground` y `surface`. */
  inkMuted: string;
  /** Líneas divisorias finas. */
  hairline: string;
  /** Acción principal (botón «+», Guardar). */
  action: string;
  onAction: string;
  /** Píldora de la pestaña activa y selección. */
  selected: string;
  onSelected: string;
  /** Ingresos. Los gastos van en `ink`: LESS informa, no regaña. */
  income: string;
  error: string;
  /** Anillos de guilloche. */
  guilloche: string;
  scrim: string;
};

export const palettes: Record<ColorScheme, Palette> = {
  light: {
    ground: '#FFFFFF',
    surface: '#F8F9FA',
    surfaceRaised: '#FFFFFF',
    ink: '#202124',
    inkMuted: '#5F6368',
    hairline: '#DADCE0',
    action: '#0B57D0',
    onAction: '#FFFFFF',
    selected: '#D3E3FD',
    onSelected: '#041E49',
    income: '#188038',
    error: '#D93025',
    guilloche: 'rgba(11, 87, 208, 0.10)',
    scrim: 'rgba(32, 33, 36, 0.45)',
  },
  dark: {
    ground: '#1F1F1F',
    surface: '#28292A',
    surfaceRaised: '#303134',
    ink: '#E8EAED',
    inkMuted: '#9AA0A6',
    hairline: '#3C4043',
    action: '#A8C7FA',
    onAction: '#062E6F',
    selected: '#004A77',
    onSelected: '#C2E7FF',
    income: '#81C995',
    error: '#F28B82',
    guilloche: 'rgba(168, 199, 250, 0.10)',
    scrim: 'rgba(0, 0, 0, 0.6)',
  },
};

/**
 * Tintas de cuenta (colores de Google Material, tono 700). Cada cuenta tiene una y solo una;
 * ese color significa esa cuenta en toda la app y nada más. Todas sostienen texto blanco con
 * contraste ≥ 4.5:1. Las claves se conservan por compatibilidad con los datos guardados.
 */
export const accountInks = {
  violeta: '#8430CE',
  naranja: '#C26401',
  rojo: '#C5221F',
  /** Antes ocre; ahora verde (la clave se mantiene). */
  ocre: '#137333',
  /** Antes acero; ahora azul (la clave se mantiene). */
  acero: '#1967D2',
  turquesa: '#007B83',
} as const;

export type AccountInk = keyof typeof accountInks;

/**
 * Tonos de categoría: un fondo suave y un ícono oscuro del mismo tono.
 * Son tonales a propósito, para no confundirse con las tintas sólidas de las cuentas.
 */
export const categoryTones = {
  lila: { light: { bg: '#F3E8FD', fg: '#8430CE' }, dark: { bg: '#42265E', fg: '#D7AEFB' } },
  durazno: { light: { bg: '#FEEFE3', fg: '#C26401' }, dark: { bg: '#4A2C14', fg: '#FCAD70' } },
  cielo: { light: { bg: '#E8F0FE', fg: '#1967D2' }, dark: { bg: '#1E3A5F', fg: '#8AB4F8' } },
  arena: { light: { bg: '#FEF7E0', fg: '#B06000' }, dark: { bg: '#4A3B10', fg: '#FDD663' } },
  rosa: { light: { bg: '#FCE8E6', fg: '#C5221F' }, dark: { bg: '#5C2B29', fg: '#F28B82' } },
  menta: { light: { bg: '#E4F7FB', fg: '#007B83' }, dark: { bg: '#123F45', fg: '#78D9EC' } },
  hoja: { light: { bg: '#E6F4EA', fg: '#137333' }, dark: { bg: '#1E4129', fg: '#81C995' } },
  pizarra: { light: { bg: '#F1F3F4', fg: '#5F6368' }, dark: { bg: '#3C4043', fg: '#BDC1C6' } },
  fucsia: { light: { bg: '#FDE7F3', fg: '#B80672' }, dark: { bg: '#5C1F42', fg: '#FBA9D6' } },
  indigo: { light: { bg: '#E8EAF6', fg: '#303F9F' }, dark: { bg: '#2A2F5B', fg: '#C5CAE9' } },
  petroleo: { light: { bg: '#E0F2F1', fg: '#00695C' }, dark: { bg: '#123D39', fg: '#80CBC4' } },
  lima: { light: { bg: '#F1F8E9', fg: '#33691E' }, dark: { bg: '#2E3D1B', fg: '#C5E1A5' } },
  coral: { light: { bg: '#FBE9E7', fg: '#BF360C' }, dark: { bg: '#4E2318', fg: '#FFAB91' } },
  cafe: { light: { bg: '#EFEBE9', fg: '#4E342E' }, dark: { bg: '#3E2E29', fg: '#BCAAA4' } },
  acero: { light: { bg: '#ECEFF1', fg: '#37474F' }, dark: { bg: '#2C373D', fg: '#B0BEC5' } },
  vino: { light: { bg: '#F8E5EC', fg: '#880E4F' }, dark: { bg: '#4A1A2E', fg: '#E8A4BC' } },
} as const;

export type CategoryTone = keyof typeof categoryTones;

/**
 * Color vivo de cada tono para gráficas (porciones de la dona). Los tonos de arriba son para
 * íconos y fondos; en una gráfica se ven apagados.
 */
export const categoryChartColors: Record<CategoryTone, { light: string; dark: string }> = {
  lila: { light: '#A142F4', dark: '#C58AF9' },
  durazno: { light: '#FA7B17', dark: '#FCAD70' },
  cielo: { light: '#4285F4', dark: '#8AB4F8' },
  arena: { light: '#FBBC04', dark: '#FDD663' },
  rosa: { light: '#EA4335', dark: '#F28B82' },
  menta: { light: '#12B5CB', dark: '#78D9EC' },
  hoja: { light: '#34A853', dark: '#81C995' },
  pizarra: { light: '#9AA0A6', dark: '#BDC1C6' },
  fucsia: { light: '#F439A0', dark: '#FBA9D6' },
  indigo: { light: '#5C6BC0', dark: '#9FA8DA' },
  petroleo: { light: '#009688', dark: '#80CBC4' },
  lima: { light: '#7CB342', dark: '#AED581' },
  coral: { light: '#FF5722', dark: '#FF8A65' },
  cafe: { light: '#8D6E63', dark: '#BCAAA4' },
  acero: { light: '#607D8B', dark: '#90A4AE' },
  vino: { light: '#C2185B', dark: '#E8A4BC' },
};

/**
 * Círculo de categoría sólido: fondo en color vivo (un punto más profundo que el de gráficas para
 * que el ícono blanco se lea) e ícono blanco; amarillo y lima llevan ícono oscuro.
 */
export const categorySolid: Record<CategoryTone, { bg: string; fg: string }> = {
  lila: { bg: '#9334E6', fg: '#FFFFFF' },
  durazno: { bg: '#E8710A', fg: '#FFFFFF' },
  cielo: { bg: '#1A73E8', fg: '#FFFFFF' },
  arena: { bg: '#F9AB00', fg: '#202124' },
  rosa: { bg: '#D93025', fg: '#FFFFFF' },
  menta: { bg: '#129EAF', fg: '#FFFFFF' },
  hoja: { bg: '#1E8E3E', fg: '#FFFFFF' },
  pizarra: { bg: '#80868B', fg: '#FFFFFF' },
  fucsia: { bg: '#E52592', fg: '#FFFFFF' },
  indigo: { bg: '#3F51B5', fg: '#FFFFFF' },
  petroleo: { bg: '#00897B', fg: '#FFFFFF' },
  lima: { bg: '#7CB342', fg: '#202124' },
  coral: { bg: '#F4511E', fg: '#FFFFFF' },
  cafe: { bg: '#795548', fg: '#FFFFFF' },
  acero: { bg: '#546E7A', fg: '#FFFFFF' },
  vino: { bg: '#AD1457', fg: '#FFFFFF' },
};

/** Escala de espaciado en dp, base 4. */
export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const fontFamily = {
  regular: 'Geist_400Regular',
  medium: 'Geist_500Medium',
  semibold: 'Geist_600SemiBold',
  bold: 'Geist_700Bold',
  extrabold: 'Geist_800ExtraBold',
} as const;

export type FontWeightName = keyof typeof fontFamily;

/**
 * Escala tipográfica (sp; sigue el tamaño de letra del sistema).
 * `numeral` es la cifra de billete del saldo total.
 */
export const typeScale = {
  numeral: { fontSize: 52, lineHeight: 56, letterSpacing: -2, weight: 'extrabold' },
  amount: { fontSize: 28, lineHeight: 34, letterSpacing: -0.8, weight: 'extrabold' },
  title: { fontSize: 22, lineHeight: 28, letterSpacing: -0.4, weight: 'bold' },
  heading: { fontSize: 17, lineHeight: 22, letterSpacing: -0.2, weight: 'bold' },
  body: { fontSize: 15, lineHeight: 20, letterSpacing: 0, weight: 'semibold' },
  bodyRegular: { fontSize: 15, lineHeight: 21, letterSpacing: 0, weight: 'regular' },
  label: { fontSize: 13, lineHeight: 18, letterSpacing: 0, weight: 'semibold' },
  caption: { fontSize: 12, lineHeight: 16, letterSpacing: 0.1, weight: 'medium' },
} as const satisfies Record<
  string,
  { fontSize: number; lineHeight: number; letterSpacing: number; weight: FontWeightName }
>;

export type TypeRole = keyof typeof typeScale;

/** Tamaño mínimo de toque: 48 dp (Android) cubre los 44 pt de iOS. */
export const touchTarget = 48;

/** Duraciones de movimiento (ms). Cortas: la app carga directo a la tarea. */
export const motion = {
  fast: 150,
  base: 220,
  spring: { damping: 22, stiffness: 240, mass: 0.9 },
} as const;
