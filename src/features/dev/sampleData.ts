// Datos de ejemplo para mirar las estadísticas en la versión de desarrollo. Nunca en la versión real.
import { localISODate } from '@/domain/dates';
import type { Category, NewMovement } from '@/features/data/types';

/** Nota con la que se marcan, para reconocerlos (y borrarlos con «Empezar de cero»). */
export const SAMPLE_NOTE = 'Dato de ejemplo';

type Plan = { category: string; type: 'expense' | 'income'; names: string[]; times: [number, number]; amount: [number, number] };

// Un mes típico: cuántas veces aparece cada categoría y entre qué montos (pesos).
const PLANS: Plan[] = [
  { category: 'Salario', type: 'income', names: ['Salario'], times: [1, 1], amount: [3_500_000, 3_500_000] },
  { category: 'Negocio', type: 'income', names: ['Venta', 'Trabajo extra'], times: [0, 2], amount: [150_000, 600_000] },
  { category: 'Regalos', type: 'income', names: ['Regalo'], times: [0, 1], amount: [50_000, 200_000] },
  { category: 'Inversión', type: 'income', names: ['Rendimientos'], times: [0, 1], amount: [20_000, 90_000] },
  { category: 'Casa', type: 'expense', names: ['Arriendo'], times: [1, 1], amount: [1_200_000, 1_200_000] },
  { category: 'Casa', type: 'expense', names: ['Servicios', 'Aseo'], times: [1, 2], amount: [60_000, 220_000] },
  { category: 'Supermercado', type: 'expense', names: ['Mercado', 'D1', 'Éxito'], times: [3, 6], amount: [40_000, 250_000] },
  { category: 'Comida', type: 'expense', names: ['Almuerzo', 'Corrientazo', 'Café', 'Empanadas'], times: [6, 12], amount: [6_000, 32_000] },
  { category: 'Transporte', type: 'expense', names: ['Bus', 'Taxi', 'Gasolina'], times: [6, 12], amount: [3_000, 60_000] },
  { category: 'Restaurante', type: 'expense', names: ['Cena', 'Hamburguesa', 'Pizza'], times: [1, 4], amount: [35_000, 130_000] },
  { category: 'Entretenimiento', type: 'expense', names: ['Cine', 'Netflix', 'Concierto'], times: [1, 3], amount: [18_000, 150_000] },
  { category: 'Comunicaciones', type: 'expense', names: ['Plan celular'], times: [1, 1], amount: [55_000, 65_000] },
  { category: 'Deporte', type: 'expense', names: ['Gimnasio'], times: [0, 1], amount: [77_000, 77_000] },
  { category: 'Salud', type: 'expense', names: ['Farmacia', 'Cita médica'], times: [0, 2], amount: [15_000, 120_000] },
  { category: 'Ropa', type: 'expense', names: ['Camisa', 'Zapatos', 'Pantalón'], times: [0, 2], amount: [60_000, 250_000] },
  { category: 'Educación', type: 'expense', names: ['Curso', 'Libro'], times: [0, 1], amount: [40_000, 180_000] },
  { category: 'Regalos', type: 'expense', names: ['Regalo'], times: [0, 2], amount: [30_000, 150_000] },
  { category: 'Electrónica', type: 'expense', names: ['Audífonos', 'Cargador'], times: [0, 1], amount: [30_000, 220_000] },
  { category: 'Viaje', type: 'expense', names: ['Pasajes', 'Hotel'], times: [0, 1], amount: [150_000, 600_000] },
];

/** Generador pseudoaleatorio con semilla (mulberry32): los mismos datos cada vez. */
function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Movimientos de ejemplo de los últimos `months` meses hasta `today` (incluido el mes actual, sin
 * pasar de hoy). Solo usa categorías que existan (por nombre y tipo) y las cuentas dadas. En el mes
 * actual, algunos gastos quedan pendientes.
 */
export function sampleMovements(
  categories: readonly Category[],
  accountIds: readonly string[],
  today: Date,
  months = 6,
  seed = 2027,
): NewMovement[] {
  if (accountIds.length === 0) return [];
  const rand = seeded(seed);
  const between = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];
  const out: NewMovement[] = [];

  for (let back = months - 1; back >= 0; back--) {
    const first = new Date(today.getFullYear(), today.getMonth() - back, 1);
    const isCurrent = back === 0;
    const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const lastDay = isCurrent ? today.getDate() : daysInMonth;

    for (const plan of PLANS) {
      const category = categories.find((c) => c.name === plan.category && c.type === plan.type);
      if (!category) continue;
      const times = between(plan.times[0], plan.times[1]);
      for (let k = 0; k < times; k++) {
        // El salario y el arriendo, a comienzo de mes; lo demás, cualquier día.
        const fixedDay = plan.names[0] === 'Salario' || plan.names[0] === 'Arriendo';
        const day = fixedDay ? 1 : between(1, lastDay);
        const date = localISODate(new Date(first.getFullYear(), first.getMonth(), day));
        const amount = Math.round(between(plan.amount[0], plan.amount[1]) / 1000) * 1000;
        out.push({
          type: plan.type,
          amount,
          accountId: pick(accountIds),
          categoryId: category.id,
          name: pick(plan.names),
          note: SAMPLE_NOTE,
          paid: !(isCurrent && plan.type === 'expense' && rand() < 0.12),
          date,
          time: `${String(between(7, 21)).padStart(2, '0')}:${String(between(0, 59)).padStart(2, '0')}`,
        });
      }
    }
  }
  return out;
}

/** Presupuestos de ejemplo (pesos al mes) por nombre de categoría: uno holgado, uno justo y uno que se pasa. */
export const SAMPLE_BUDGETS: { category: string; pesos: number }[] = [
  { category: 'Supermercado', pesos: 900_000 },
  { category: 'Comida', pesos: 200_000 },
  { category: 'Transporte', pesos: 150_000 },
  { category: 'Entretenimiento', pesos: 250_000 },
];

/** Metas de ejemplo con sus aportes (pesos). */
export const SAMPLE_GOALS: { name: string; icon: 'umbrella' | 'map'; tone: 'hoja' | 'cielo'; target: number; monthsAhead: number | null; deposits: number[] }[] = [
  { name: 'Fondo de emergencia', icon: 'umbrella', tone: 'hoja', target: 6_000_000, monthsAhead: null, deposits: [500_000, 300_000, 400_000] },
  { name: 'Viaje a Cartagena', icon: 'map', tone: 'cielo', target: 2_500_000, monthsAhead: 5, deposits: [350_000, 250_000] },
];

/** Deseos de ejemplo (sin foto: las fotos se ponen a mano). */
export const SAMPLE_WISHES: { name: string; url: string; price: number | null; note: string; status: 'wanted' | 'bought' | 'dropped' }[] = [
  { name: 'AirPods Pro 3', url: 'https://www.apple.com/co/airpods-pro/', price: 1_299_000, note: 'Para el gimnasio', status: 'wanted' },
  { name: 'iPad Air', url: 'https://www.apple.com/co/ipad-air/', price: 3_199_000, note: '', status: 'wanted' },
  { name: 'Nintendo Switch 2', url: 'https://www.nintendo.com/us/gaming-systems/switch-2/', price: null, note: '¿Esperar a una oferta?', status: 'wanted' },
  { name: 'Apple Watch', url: 'https://www.apple.com/co/apple-watch-series-11/', price: 1_899_000, note: '', status: 'bought' },
];

/** Más metas de ejemplo (para las capturas del README): nombre, ícono, color, meta, meses hasta la fecha y aportes. */
export const MORE_SAMPLE_GOALS: { name: string; icon: 'truck' | 'monitor' | 'gift' | 'book-open' | 'music'; tone: 'arena' | 'cielo' | 'rosa' | 'lila' | 'coral'; target: number; monthsAhead: number | null; deposits: number[] }[] = [
  { name: 'Moto', icon: 'truck', tone: 'arena', target: 9_000_000, monthsAhead: 10, deposits: [1_500_000, 800_000, 700_000] },
  { name: 'Computador nuevo', icon: 'monitor', tone: 'cielo', target: 4_500_000, monthsAhead: 6, deposits: [600_000, 400_000] },
  { name: 'Regalos de Navidad', icon: 'gift', tone: 'rosa', target: 800_000, monthsAhead: 12, deposits: [200_000, 150_000, 250_000] },
  { name: 'Matrícula del semestre', icon: 'book-open', tone: 'lila', target: 3_200_000, monthsAhead: 4, deposits: [1_000_000, 900_000] },
  { name: 'Concierto', icon: 'music', tone: 'coral', target: 450_000, monthsAhead: 2, deposits: [450_000] },
];

/** Deseos de ejemplo con foto (la foto se descarga una vez, solo en desarrollo). */
export const MORE_SAMPLE_WISHES: { name: string; image: string; url: string; price: number; note: string; status: 'wanted' | 'bought' }[] = [
  { name: 'AirPods Pro 3', image: 'https://www.apple.com/v/airpods-pro/t/images/meta/og__c0ceegchesom_overview.png', url: 'https://www.apple.com/co/airpods-pro/', price: 1_299_000, note: 'Para el gimnasio', status: 'wanted' },
  { name: 'iPhone 17 Pro', image: 'https://www.apple.com/v/iphone/home/ck/images/meta/iphone__bh930eyjnj0i_og.png', url: 'https://www.apple.com/co/iphone-17-pro/', price: 6_299_000, note: 'Cuando el mío ya no dé más', status: 'wanted' },
  { name: 'MacBook Air', image: 'https://www.apple.com/v/macbook-air/z/images/meta/macbook_air_mx__ez5y0k5yy7au_og.png', url: 'https://www.apple.com/co/macbook-air/', price: 5_499_000, note: '', status: 'wanted' },
  { name: 'iPad Air', image: 'https://www.apple.com/v/ipad-air/ah/images/meta/ipad-air_overview__bc2fd15uec0y_og.png', url: 'https://www.apple.com/co/ipad-air/', price: 3_199_000, note: 'Para dibujar', status: 'wanted' },
  { name: 'Apple Watch', image: 'https://www.apple.com/assets-www/es_CO/watch/01_og/watch_og_d41ec2727.png', url: 'https://www.apple.com/co/apple-watch-series-11/', price: 1_899_000, note: '', status: 'bought' },
];
