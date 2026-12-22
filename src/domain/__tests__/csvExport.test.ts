import { describe, expect, it } from '@jest/globals';

import { movementsCsv } from '../csvExport';

const accounts = [
  { id: 'a1', name: 'Nequi' },
  { id: 'a2', name: 'Efectivo' },
];
const categories = [{ id: 'c1', name: 'Comida' }];

describe('movementsCsv', () => {
  it('una fila por movimiento y transferencia, del más reciente al más antiguo, con BOM y punto y coma', () => {
    const csv = movementsCsv({
      movements: [
        { type: 'expense', amount: 12000, accountId: 'a1', categoryId: 'c1', name: 'Almuerzo', note: '', paid: true, date: '2026-12-01', time: '12:30' },
        { type: 'income', amount: 500000, accountId: 'a2', categoryId: 'c1', name: 'Pago', note: 'quincena', paid: false, date: '2026-12-15', time: '08:00' },
      ],
      transfers: [{ fromAccountId: 'a1', toAccountId: 'a2', amount: 50000, note: '', date: '2026-12-10', time: '09:00' }],
      accounts,
      categories,
    });
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv.slice(1).split('\r\n')).toEqual([
      'Fecha;Hora;Tipo;Nombre;Categoría;Cuenta;Monto;Estado;Nota',
      '2026-12-15;08:00;Ingreso;Pago;Comida;Efectivo;500000;Pendiente;quincena',
      '2026-12-10;09:00;Transferencia;;;Nequi → Efectivo;50000;Pagado;',
      '2026-12-01;12:30;Gasto;Almuerzo;Comida;Nequi;-12000;Pagado;',
      '',
    ]);
  });

  it('protege comillas, punto y coma, saltos de línea y fórmulas', () => {
    const csv = movementsCsv({
      movements: [
        { type: 'expense', amount: 1, accountId: 'a1', categoryId: 'zz', name: '=HYPERLINK("x")', note: 'a;b\nc', paid: true, date: '2026-01-01', time: '00:00' },
      ],
      transfers: [],
      accounts,
      categories,
    });
    expect(csv.split('\r\n')[1]).toBe(`2026-01-01;00:00;Gasto;"'=HYPERLINK(""x"")";;Nequi;-1;Pagado;"a;b\nc"`);
  });
});
