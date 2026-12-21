// Búsqueda de texto para LESS. No depende de React Native.

/** Minúsculas, sin tildes y sin puntos ni comas de miles (para buscar montos «1.350.000» como «1350000»). */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/(\d)[.,](?=\d)/g, '$1');
}

/** Cada palabra de la búsqueda debe aparecer en alguno de los campos. Una búsqueda vacía coincide con todo. */
export function matchesSearch(fields: readonly string[], query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = fields.map(normalize).join(' ');
  return words.every((w) => haystack.includes(w));
}
