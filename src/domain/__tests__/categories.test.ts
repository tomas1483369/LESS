import { describe, expect, it } from '@jest/globals';

import { categoryNameProblem } from '../categories';

const existing = [
  { id: 'c1', name: 'Comida', type: 'expense' as const },
  { id: 'c2', name: 'Educación', type: 'expense' as const },
  { id: 'i1', name: 'Regalos', type: 'income' as const },
];

describe('categoryNameProblem', () => {
  it('acepta un nombre nuevo', () => {
    expect(categoryNameProblem('Mascotas', 'expense', existing)).toBeNull();
  });

  it('rechaza vacío o solo espacios', () => {
    expect(categoryNameProblem('   ', 'expense', existing)).toMatch(/nombre/i);
  });

  it('rechaza nombres de más de 30 caracteres', () => {
    expect(categoryNameProblem('x'.repeat(31), 'expense', existing)).toMatch(/30/);
  });

  it('rechaza un nombre repetido en el mismo tipo, sin importar mayúsculas ni tildes', () => {
    expect(categoryNameProblem('comida', 'expense', existing)).toMatch(/ya existe/i);
    expect(categoryNameProblem('educacion', 'expense', existing)).toMatch(/ya existe/i);
  });

  it('permite el mismo nombre en el otro tipo', () => {
    expect(categoryNameProblem('Regalos', 'expense', existing)).toBeNull();
  });

  it('al editar, no choca consigo misma', () => {
    expect(categoryNameProblem('Comida', 'expense', existing, 'c1')).toBeNull();
  });
});
