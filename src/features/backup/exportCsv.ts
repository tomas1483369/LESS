import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { movementsCsv } from '@/domain/csvExport';
import { localISODate } from '@/domain/dates';

/** Crea el CSV de movimientos y abre el menú para compartir (Drive, correo, WhatsApp, Excel…). */
export async function shareMovementsCsv(data: Parameters<typeof movementsCsv>[0]): Promise<void> {
  const file = new File(Paths.cache, `LESS-movimientos-${localISODate()}.csv`);
  if (file.exists) file.delete();
  file.create();
  file.write(movementsCsv(data));
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Exportar movimientos', UTI: 'public.comma-separated-values-text' });
}

/** Borra los archivos exportados que quedaron en la caché (el CSV va sin cifrar). Se llama al abrir LESS. */
export function cleanupExports(): void {
  try {
    for (const item of Paths.cache.list()) {
      if (item instanceof File && /^LESS-(movimientos-.*\.csv|respaldo-.*\.less)$/.test(item.name)) item.delete();
    }
  } catch {
    // Si la caché no se puede leer, no pasa nada: Android la limpia solo.
  }
}
