// Modelos que usan las pantallas. Montos en pesos enteros; la base guarda amount_minor (decisión 0007).
import type { StripArtKey, WalletArtKey } from '@/design/cardArt';
import type { IconName } from '@/design/components/Icon';
import type { AccountInk, CategoryTone } from '@/design/tokens';

export type Account = {
  id: string;
  name: string;
  kind: string;
  ink: AccountInk;
  /** Saldo inicial en pesos; el saldo visible suma los movimientos. */
  openingBalance: number;
  /** Diseño elegido para la Billetera; nulo = el de su banco por el nombre (decisiones 0015 y 0031). */
  cardArt: WalletArtKey | null;
  /** Diseño elegido para la pila del Inicio; nulo = el de su banco por el nombre (decisión 0031). */
  cardStrip: StripArtKey | null;
};

export type Category = {
  id: string;
  name: string;
  icon: IconName;
  /** Color por defecto de la categoría. */
  tone: CategoryTone;
  type: 'expense' | 'income';
  /** Atajo en el «+» (decisión 0011). */
  isFavorite: boolean;
};

export type Movement = {
  id: string;
  type: 'expense' | 'income';
  /** Pesos enteros, siempre positivos; el tipo da el signo. */
  amount: number;
  accountId: string;
  categoryId: string;
  /** Qué fue exactamente («Almuerzo corrientazo»). */
  name: string;
  /** Nota opcional. */
  note: string;
  /** Pendiente = aún no pagado (o no recibido); no mueve el saldo. */
  paid: boolean;
  /** Fecha local `YYYY-MM-DD` de cuando ocurrió. */
  date: string;
  /** Hora local `HH:mm`. */
  time: string;
};

export type NewMovement = Omit<Movement, 'id'>;

/** Lo que se edita de una cuenta. `currentBalance` en pesos enteros ≥ 0 (decisión 0014). */
export type AccountInput = {
  name: string;
  kind: string;
  ink: AccountInk;
  currentBalance: number;
  cardArt: WalletArtKey | null;
  cardStrip: StripArtKey | null;
};

/** Paso de plata entre cuentas propias (decisión 0016). Pesos enteros, positivo. */
export type Transfer = {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  note: string;
  /** Fecha local `YYYY-MM-DD`. */
  date: string;
  /** Hora local `HH:mm`. */
  time: string;
};

export type NewTransfer = Omit<Transfer, 'id'>;

/** Lo que se edita de una categoría (el tipo solo se elige al crearla). */
export type CategoryInput = {
  name: string;
  icon: IconName;
  tone: CategoryTone;
  isFavorite: boolean;
};

/** Meta de ahorro (decisión 0026). Pesos enteros; `deadline` es `AAAA-MM-DD` o null. */
export type Goal = {
  id: string;
  name: string;
  icon: IconName;
  tone: CategoryTone;
  target: number;
  deadline: string | null;
};

export type GoalInput = Omit<Goal, 'id'>;

/** Aporte (positivo) o retiro (negativo) a una meta, en pesos enteros. No mueve saldos. */
export type GoalContribution = {
  id: string;
  goalId: string;
  amount: number;
  date: string;
  note: string;
};

/** Deseo de la lista (decisión 0027). Pesos enteros; `image` es una data URI JPEG o null. */
export type Wish = {
  id: string;
  name: string;
  price: number | null;
  url: string | null;
  image: string | null;
  note: string;
  status: 'wanted' | 'bought' | 'dropped';
  /** Cuándo se agregó (ISO) y cuándo se decidió (comprado o descartado). */
  createdAt: string;
  decidedAt: string | null;
};

export type WishInput = Pick<Wish, 'name' | 'price' | 'url' | 'image' | 'note'>;
