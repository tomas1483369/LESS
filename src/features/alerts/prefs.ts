import { useMMKVBoolean, useMMKVNumber } from 'react-native-mmkv';

/** Preferencias de alertas (decisión 0025). Preferencias de interfaz en MMKV (decisión 0007). Todas encendidas por defecto. */
export function useAlertPrefs() {
  const [budget, setBudget] = useMMKVBoolean('alerts.budget');
  const [pace, setPace] = useMMKVBoolean('alerts.pace');
  const [big, setBig] = useMMKVBoolean('alerts.big');
  const [reminder, setReminder] = useMMKVBoolean('alerts.reminder');
  const [recap, setRecap] = useMMKVBoolean('alerts.recap');
  const [hour, setHour] = useMMKVNumber('alerts.reminder.hour');
  const [minute, setMinute] = useMMKVNumber('alerts.reminder.minute');
  return {
    budget: budget ?? true,
    pace: pace ?? true,
    big: big ?? true,
    reminder: reminder ?? true,
    recap: recap ?? true,
    hour: hour ?? 20,
    minute: minute ?? 0,
    setBudget,
    setPace,
    setBig,
    setReminder,
    setRecap,
    setTime: (h: number, m: number) => {
      setHour(h);
      setMinute(m);
    },
  };
}
