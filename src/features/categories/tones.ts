import { categoryTones, type CategoryTone } from '@/design/tokens';

/** Los 16 colores de categoría (y de meta), en el orden del selector. */
export const TONES = Object.keys(categoryTones) as CategoryTone[];
export const TONE_NAMES: Record<CategoryTone, string> = {
  lila: 'Morado',
  durazno: 'Naranja',
  cielo: 'Azul',
  arena: 'Amarillo',
  rosa: 'Rojo',
  menta: 'Cian',
  hoja: 'Verde',
  pizarra: 'Gris',
  fucsia: 'Fucsia',
  indigo: 'Índigo',
  petroleo: 'Petróleo',
  lima: 'Lima',
  coral: 'Coral',
  cafe: 'Café',
  acero: 'Acero',
  vino: 'Vino',
};
