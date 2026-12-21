// Reglas de las categorías de LESS. No depende de React Native.

export const MAX_CATEGORY_NAME = 30;

type CategoryLike = { id: string; name: string; type: 'expense' | 'income' };

/** Para comparar nombres sin importar mayúsculas, tildes ni espacios de más. */
function normalized(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/** Por qué un nombre de categoría no sirve, o null si sirve. Al editar, `editingId` excluye a la propia categoría. */
export function categoryNameProblem(
  name: string,
  type: 'expense' | 'income',
  existing: readonly CategoryLike[],
  editingId?: string,
): string | null {
  const n = normalized(name);
  if (!n) return 'Escribe un nombre';
  if (name.trim().length > MAX_CATEGORY_NAME) return `Máximo ${MAX_CATEGORY_NAME} caracteres`;
  const clash = existing.some((c) => c.type === type && c.id !== editingId && normalized(c.name) === n);
  return clash ? `Ya existe una categoría «${name.trim()}»` : null;
}
