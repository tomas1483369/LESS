import { Platform, ToastAndroid } from 'react-native';
import { useMMKV } from 'react-native-mmkv';

import { bigExpense, budgetCrossing, spendingPace } from '@/domain/alerts';
import { limitFor, monthKey } from '@/domain/budgets';
import { currentYearMonth, isInYearMonth, localISODate, sameYearMonth, yearMonthOf } from '@/domain/dates';
import { formatCOP } from '@/domain/money';
import { useDataStore, type NewMovement } from '@/features/data/store';

import { notifyNow } from './notify';
import { useAlertPrefs } from './prefs';

type Alert = { key?: string; title: string; body: string };

/**
 * Prepara los avisos de un gasto nuevo con los datos de antes de guardarlo: si cruza un
 * presupuesto, si el mes va más rápido de lo normal o si es un gasto grande. Devuelve una función
 * que los envía (notificación, o un aviso breve en la app sin permiso); hay que llamarla solo
 * después de guardar bien el gasto. Cada aviso de presupuesto o de ritmo sale una vez por mes.
 * Un error aquí nunca impide guardar.
 */
export function useSpendingAlerts(): (m: NewMovement) => () => void {
  const { movements, budgets, categories } = useDataStore();
  const prefs = useAlertPrefs();
  const storage = useMMKV();

  const noop = () => undefined;
  return (m) => {
    try {
      return prepare(m);
    } catch {
      return noop;
    }
  };

  function prepare(m: NewMovement): () => void {
    if (m.type !== 'expense') return noop;
    const name = categories.find((c) => c.id === m.categoryId)?.name ?? 'esta categoría';
    const month = yearMonthOf(m.date);
    const alerts: Alert[] = [];

    if (prefs.budget) {
      const limit = limitFor(budgets, m.categoryId, month);
      const before = movements
        .filter((x) => x.type === 'expense' && x.categoryId === m.categoryId && isInYearMonth(x.date, month))
        .reduce((s, x) => s + x.amount, 0);
      const after = before + m.amount;
      const level = budgetCrossing(limit, before, after);
      if (level && limit !== null) {
        alerts.push(
          level === 'near'
            ? {
                key: `alerts.sent.budget.${m.categoryId}.${monthKey(month)}.near`,
                title: `Vas en el 80 % de ${name}`,
                body: `Llevas ${formatCOP(after)} de ${formatCOP(limit)} este mes. Te quedan ${formatCOP(limit - after)}.`,
              }
            : {
                key: `alerts.sent.budget.${m.categoryId}.${monthKey(month)}.over`,
                title: `Te pasaste en ${name}`,
                body: `Llevas ${formatCOP(after)} de un límite de ${formatCOP(limit)} (${formatCOP(after - limit, 'always')}).`,
              },
        );
      }
    }

    if (prefs.big && m.paid) {
      const since = new Date();
      since.setMonth(since.getMonth() - 6);
      const from = localISODate(since);
      const previous = movements
        .filter((x) => x.type === 'expense' && x.paid && x.categoryId === m.categoryId && x.date >= from)
        .map((x) => x.amount);
      const big = bigExpense(m.amount, previous);
      if (big) {
        alerts.push({
          title: `Gasto grande en ${name}`,
          body: `${formatCOP(m.amount)} es unas ${String(big.times).replace('.', ',')} veces lo que sueles gastar ahí (${formatCOP(big.typical)}).`,
        });
      }
    }

    if (prefs.pace && m.paid && sameYearMonth(month, currentYearMonth())) {
      const pace = spendingPace([...movements, m], new Date());
      if (pace) {
        alerts.push({
          key: `alerts.sent.pace.${monthKey(month)}`,
          title: 'Este mes vas gastando más de lo normal',
          body: `Llevas ${formatCOP(pace.soFar)}; a esta altura del mes sueles llevar ${formatCOP(pace.typical)}.`,
        });
      }
    }

    return () => {
      for (const a of alerts) {
        try {
          if (a.key) {
            if (storage.getBoolean(a.key)) continue;
            storage.set(a.key, true);
          }
          const fallback = () => {
            if (Platform.OS === 'android') ToastAndroid.show(`${a.title}. ${a.body}`, ToastAndroid.LONG);
          };
          notifyNow(a.title, a.body)
            .then((shown) => {
              if (!shown) fallback();
            })
            .catch(fallback);
        } catch {
          // Un aviso que falla no debe afectar lo demás.
        }
      }
    };
  }
}
