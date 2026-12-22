// Vista previa de un enlace de producto (decisión 0027): foto, nombre y precio que la página publica.
// No depende de React Native.

export type LinkPreview = { title: string | null; image: string | null; price: number | null };

const ENTITIES: Record<string, string> = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' };
function decode(s: string): string {
  return s
    .replace(/&(amp|quot|#39|apos|lt|gt|nbsp);/g, (m) => ENTITIES[m] ?? m)
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .trim();
}

/** Valor del atributo `content` de la primera etiqueta <meta> (u otra) cuyo atributo `attr` vale `key`. */
function metaContent(html: string, keys: readonly string[]): string | null {
  const tags = html.match(/<(meta|span|link)\b[^>]*>/gi) ?? [];
  for (const key of keys) {
    for (const tag of tags) {
      const named = new RegExp(`\\b(?:property|name|itemprop|rel)\\s*=\\s*["']${key}["']`, 'i').test(tag);
      if (!named) continue;
      // «content» suelto (no «data-content»), entre comillas dobles o simples.
      const value = tag.match(/(?<![-\w])(?:content|href)\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const text = value ? (value[1] ?? value[2] ?? '') : '';
      if (text.trim()) return decode(text);
    }
  }
  return null;
}

const MAX_PRICE = 999_999_999_999;

/** Pesos enteros a partir de un texto de precio («$ 1.350.000», «89990.00», «1.299.900,50»); null si no hay número. */
export function parsePrice(text: string): number | null {
  const s = text.replace(/[^\d.,]/g, '');
  if (!/\d/.test(s)) return null;
  let n: number;
  if (s.includes('.') && s.includes(',')) {
    n = s.lastIndexOf(',') > s.lastIndexOf('.') ? Number(s.replace(/\./g, '').replace(',', '.')) : Number(s.replace(/,/g, ''));
  } else if (s.includes('.')) {
    n = /^\d{1,3}(\.\d{3})+$/.test(s) ? Number(s.replace(/\./g, '')) : Number(s);
  } else if (s.includes(',')) {
    n = /^\d{1,3}(,\d{3})+$/.test(s) ? Number(s.replace(/,/g, '')) : Number(s.replace(',', '.'));
  } else {
    n = Number(s);
  }
  // Más de 12 cifras no es un precio real (y no cabe en el campo de precio).
  return Number.isFinite(n) && n > 0 && n <= MAX_PRICE ? Math.round(n) : null;
}

/** Lee el nombre, la foto y el precio de la página (Open Graph, Twitter, microdatos o <title>). */
export function parseLinkPreview(html: string, pageUrl: string): LinkPreview {
  const head = html.slice(0, 400_000);
  const titleTag = head.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1];
  const title = metaContent(head, ['og:title', 'twitter:title']) ?? (titleTag ? decode(titleTag) : null);
  const rawImage = metaContent(head, ['og:image:secure_url', 'og:image', 'twitter:image', 'image_src', 'image']);
  let image: string | null = null;
  if (rawImage) {
    try {
      image = new URL(rawImage, pageUrl).toString();
    } catch {
      image = null;
    }
  }
  const rawPrice = metaContent(head, ['product:price:amount', 'og:price:amount', 'price']);
  // Solo se toma el precio si está en pesos colombianos (o la página no dice la moneda).
  const currency = metaContent(head, ['product:price:currency', 'og:price:currency', 'priceCurrency'])?.toUpperCase();
  const inPesos = !currency || currency === 'COP';
  return { title: title || null, image, price: rawPrice && inPesos ? parsePrice(rawPrice) : null };
}

/** Enlace http(s) válido (agrega https:// si falta) o null si el texto no es un enlace. */
export function normalizeUrl(text: string): string | null {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(withScheme);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (!u.hostname.includes('.')) return null;
    return u.toString();
  } catch {
    return null;
  }
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
/** Base64 de unos bytes (React Native no trae Buffer). */
export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    const n = (a << 16) | (b << 8) | c;
    out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
    out += i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=';
    out += i + 2 < bytes.length ? B64[n & 63] : '=';
  }
  return out;
}
