// Exportar movimientos a CSV para abrir en Excel o Google Sheets. No depende de React Native.

type MovementRow = {
  type: 'expense' | 'income';
  amount: number;
  accountId: string;
  categoryId: string;
  name: string;
  note: string;
  paid: boolean;
  date: string;
  time: string;
};
type TransferRow = { fromAccountId: string; toAccountId: string; amount: number; note: string; date: string; time: string };
type Named = { id: string; name: string };

const DELETED_ACCOUNT = '(cuenta borrada)';
const HEADER = ['Fecha', 'Hora', 'Tipo', 'Nombre', 'Categoría', 'Cuenta', 'Monto', 'Estado', 'Nota'];

/** Texto seguro para una celda: entre comillas si hace falta, y sin que Excel lo tome como fórmula. */
function cell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[;"\n\r]/.test(safe) || safe !== value ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/**
 * Todos los movimientos y transferencias, del más reciente al más antiguo. Separador «;» (Excel en
 * español) y BOM para que las tildes se vean bien. Montos en pesos enteros: gastos en negativo.
 */
export function movementsCsv(data: { movements: MovementRow[]; transfers: TransferRow[]; accounts: Named[]; categories: Named[] }): string {
  const account = new Map(data.accounts.map((a) => [a.id, a.name]));
  const category = new Map(data.categories.map((c) => [c.id, c.name]));
  const rows: { key: string; cells: string[] }[] = [
    ...data.movements.map((m) => ({
      key: `${m.date} ${m.time}`,
      cells: [
        m.date,
        m.time,
        m.type === 'expense' ? 'Gasto' : 'Ingreso',
        cell(m.name),
        cell(category.get(m.categoryId) ?? ''),
        cell(account.get(m.accountId) ?? DELETED_ACCOUNT),
        String(m.type === 'expense' ? -m.amount : m.amount),
        m.paid ? 'Pagado' : 'Pendiente',
        cell(m.note),
      ],
    })),
    ...data.transfers.map((t) => ({
      key: `${t.date} ${t.time}`,
      cells: [
        t.date,
        t.time,
        'Transferencia',
        '',
        '',
        cell(`${account.get(t.fromAccountId) ?? DELETED_ACCOUNT} → ${account.get(t.toAccountId) ?? DELETED_ACCOUNT}`),
        String(t.amount),
        'Pagado',
        cell(t.note),
      ],
    })),
  ].sort((a, b) => (a.key < b.key ? 1 : a.key > b.key ? -1 : 0));
  return `\uFEFF${[HEADER.join(';'), ...rows.map((r) => r.cells.join(';'))].join('\r\n')}\r\n`;
}
