// Tokens del design system de LESS — dirección «Billete colombiano».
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
    ground: '#EEF1EC',
    surface: '#F7F8F4',
    surfaceRaised: '#FFFFFF',
    ink: '#2A2F3A',
    inkMuted: '#5C6270',
    hairline: '#DCE0D8',
    action: '#2A2F3A',
    onAction: '#FFFFFF',
    selected: '#DCD4F0',
    onSelected: '#2A2F3A',
    income: '#2B7555',
    error: '#B3261E',
    guilloche: 'rgba(94, 67, 163, 0.13)',
    scrim: 'rgba(21, 23, 28, 0.4)',
  },
  dark: {
    ground: '#15171C',
    surface: '#1D2027',
    surfaceRaised: '#272B33',
    ink: '#ECEEF0',
    inkMuted: '#A4A9B4',
    hairline: '#2F343D',
    action: '#ECEEF0',
    onAction: '#15171C',
    selected: '#3B3259',
    onSelected: '#ECEEF0',
    income: '#6CC49A',
    error: '#F2B8B5',
    guilloche: 'rgba(180, 160, 235, 0.12)',
    scrim: 'rgba(0, 0, 0, 0.55)',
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
  lila: { light: { bg: '#E6E0F5', fg: '#4B3A86' }, dark: { bg: '#3A3158', fg: '#D9D0F5' } },
  durazno: { light: { bg: '#F8DDCB', fg: '#8E4417' }, dark: { bg: '#4E3324', fg: '#F6CFB3' } },
  cielo: { light: { bg: '#D7E6F2', fg: '#2F5878' }, dark: { bg: '#24384A', fg: '#C3DBEE' } },
  arena: { light: { bg: '#EADFC9', fg: '#6E5420' }, dark: { bg: '#433826', fg: '#E8D9B8' } },
  rosa: { light: { bg: '#F5D6DA', fg: '#8E2B3A' }, dark: { bg: '#4D2A31', fg: '#F2C5CC' } },
  menta: { light: { bg: '#D3EBE7', fg: '#1C5E58' }, dark: { bg: '#1F403C', fg: '#BFE3DD' } },
  hoja: { light: { bg: '#D5EBDD', fg: '#22603F' }, dark: { bg: '#21402E', fg: '#C0E3CD' } },
  pizarra: { light: { bg: '#E3E6EA', fg: '#3E4654' }, dark: { bg: '#2E333C', fg: '#D3D8DF' } },
} as const;

export type CategoryTone = keyof typeof categoryTones;

/**
 * Color vivo de cada tono para gráficas (porciones de la dona). Los tonos de arriba son para
 * íconos y fondos; en una gráfica se ven apagados.
 */
export const categoryChartColors: Record<CategoryTone, { light: string; dark: string }> = {
  lila: { light: '#7C5CD6', dark: '#A58BF0' },
  durazno: { light: '#EE8546', dark: '#F5A271' },
  cielo: { light: '#3A86D6', dark: '#6AA9E8' },
  arena: { light: '#D9A21F', dark: '#E6BF5C' },
  rosa: { light: '#DD4A61', dark: '#EC7D8E' },
  menta: { light: '#22AE9D', dark: '#4FCBBB' },
  hoja: { light: '#45A862', dark: '#6FC88A' },
  pizarra: { light: '#76808F', dark: '#9AA3B1' },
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
