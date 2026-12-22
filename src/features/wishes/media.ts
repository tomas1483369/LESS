// Foto y vista previa de enlaces para la lista de deseos (decisión 0027).
import { bytesToBase64, parseLinkPreview } from '@/domain/linkPreview';

type ImagePickerModule = typeof import('expo-image-picker');

// Módulo nativo: las versiones instaladas sin él no deben cerrarse al cargar este archivo.
let Picker: ImagePickerModule | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Picker = require('expo-image-picker') as ImagePickerModule;
} catch {
  Picker = null;
}

export const photosAvailable = Picker !== null;
const MAX_IMAGE_BYTES = 1_500_000;

/** Foto de la galería o de la cámara, recortada cuadrada y comprimida, como data URI; null si se cancela. */
export async function pickPhoto(source: 'library' | 'camera'): Promise<string | null> {
  if (!Picker) return null;
  const options = { mediaTypes: ['images' as const], allowsEditing: true, aspect: [1, 1] as [number, number], quality: 0.3, base64: true };
  if (source === 'camera') {
    const perm = await Picker.requestCameraPermissionsAsync();
    if (!perm.granted) throw new Error('camera-denied');
  }
  const result = source === 'camera' ? await Picker.launchCameraAsync(options) : await Picker.launchImageLibraryAsync(options);
  if (result.canceled || !result.assets?.[0]?.base64) return null;
  const asset = result.assets[0];
  // La foto vive dentro de la base cifrada: una muy pesada se rechaza (base64 ≈ 4/3 de los bytes).
  if ((asset.base64?.length ?? 0) * 0.75 > MAX_IMAGE_BYTES) throw new Error('photo-too-big');
  return `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`;
}

async function fetchWithTimeout(url: string, ms: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal, headers: { Accept: 'text/html,image/*;q=0.9,*/*;q=0.8' } });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Abre solo la página del enlace (la única conexión de esta función, iniciada por el autor) y
 * devuelve el nombre, el precio y la foto que publica. Lo que no se encuentre queda en null.
 */
export async function fetchLinkPreview(url: string): Promise<{ title: string | null; price: number | null; image: string | null }> {
  const page = await fetchWithTimeout(url, 12_000);
  if (!page.ok) throw new Error(`http-${page.status}`);
  const html = await page.text();
  const preview = parseLinkPreview(html, page.url || url);
  let image: string | null = null;
  if (preview.image) {
    try {
      const res = await fetchWithTimeout(preview.image, 12_000);
      const type = res.headers.get('content-type') ?? 'image/jpeg';
      if (res.ok && type.startsWith('image/') && !type.includes('svg')) {
        const bytes = new Uint8Array(await res.arrayBuffer());
        if (bytes.length > 0 && bytes.length <= MAX_IMAGE_BYTES) image = `data:${type.split(';')[0]};base64,${bytesToBase64(bytes)}`;
      }
    } catch {
      image = null;
    }
  }
  return { title: preview.title, price: preview.price, image };
}
