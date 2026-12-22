// Foto de la lista de deseos (decisión 0028): de la galería o la cámara, nunca de internet.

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
