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
 * Tintas de cuenta, tomadas de los billetes colombianos. Cada cuenta tiene una
 * y solo una; ese color significa esa cuenta en toda la app y nada más.
 * Todas sostienen texto blanco con contraste ≥ 4.5:1.
 */
export const accountInks = {
  violeta: '#5E43A3',
  naranja: '#AD501A',
  rojo: '#AE3340',
  ocre: '#86641F',
  acero: '#3D6585',
  turquesa: '#1F6B6B',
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
