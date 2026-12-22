import * as LocalAuthentication from 'expo-local-authentication';

/** Si el teléfono puede autenticar (huella, rostro, PIN, patrón o contraseña). Si no, por qué. */
export async function lockAvailability(): Promise<{ ok: true } | { ok: false; reason: string }> {
  const level = await LocalAuthentication.getEnrolledLevelAsync();
  if (level === LocalAuthentication.SecurityLevel.NONE) {
    return { ok: false, reason: 'Configura una huella, un rostro o un PIN en los ajustes del teléfono para poder usar el bloqueo.' };
  }
  return { ok: true };
}

/** Pide la huella o el rostro; si fallan, el PIN o patrón del teléfono. */
export async function authenticate(promptMessage: string): Promise<boolean> {
  const res = await LocalAuthentication.authenticateAsync({
    promptMessage,
    cancelLabel: 'Cancelar',
    disableDeviceFallback: false,
  });
  return res.success;
}
