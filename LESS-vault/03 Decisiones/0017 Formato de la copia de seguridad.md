---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0017 — Formato de la copia de seguridad

> **Revisada el 2026-12-20:** el cifrado en JavaScript (@noble, PBKDF2 con 200 000 iteraciones) tardaba demasiado en el A56. Se cambió a **SQLCipher**: la copia es una base SQLCipher cifrada con la contraseña. La clave se deriva en código nativo (PBKDF2-HMAC-SHA512, valores por defecto de SQLCipher 4) y cada página va autenticada. Se quitó @noble. Lo de abajo marcado «(v1)» ya no aplica.

## Contexto

Con datos reales en el teléfono, perder o cambiar de teléfono significa perderlo todo. La [[0006 Datos locales primero]] pide una copia **cifrada** que el usuario guarde donde quiera (Google Drive), sin servidor.

## Decisión

- **Exportar:** un archivo `LESS-respaldo-AAAA-MM-DD.less` con todas las cuentas, categorías, movimientos y transferencias (incluidos los borrados lógicos, para no perder la historia), **cifrado con una contraseña** que elige el usuario. Se comparte con el menú del sistema (Drive, correo, archivos). LESS no sube nada por su cuenta.
- **Cifrado (v1):** AES-256-GCM, con una clave derivada de la contraseña con PBKDF2-SHA256 y sal aleatoria. Las iteraciones van en el archivo, así que se pueden subir en el futuro sin romper los archivos viejos. Librerías auditadas `@noble/ciphers` y `@noble/hashes` (JS puro).
- **Integridad (v1):** GCM detecta cualquier cambio; además, el contenido lleva un SHA-256 que se verifica antes de restaurar.
- **Restaurar:** elegir el archivo → contraseña → resumen (cuántas cuentas y movimientos, y de qué fecha) → confirmación → **reemplaza** todos los datos del teléfono en una sola transacción (todo o nada).
- **La contraseña no se guarda en ningún lado.** Si se olvida, el archivo no se puede abrir.

## Consecuencias

- Requiere una build nueva (expo-file-system, expo-sharing, expo-document-picker).
- **v2 (vigente):** `sqlcipher_export` a una base adjunta con `KEY` = contraseña, más una tabla `less_backup_meta` (formato, versión 2, fecha, versión de la app). Restaurar = adjuntar con la contraseña → leer los metadatos (una contraseña incorrecta falla aquí) → en una transacción, borrar y copiar las 4 tablas usando solo las columnas comunes.
- El archivo lleva un número de versión de formato para poder leer los respaldos viejos en el futuro.
