# respaldo

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: `odd-respaldo`.
> Rama: `feat/respaldo` (sale de `develop` en `2bb3450`). Vault: [[0017 Formato de la copia de seguridad]], [[0006 Datos locales primero]].

## Objetivo

Exportar todos los datos a un archivo cifrado con contraseña, guardarlo en Drive (o donde el usuario quiera) y restaurarlo en este teléfono o en otro.

## Problema

Hoy, si el teléfono se pierde o se cambia, se pierden todos los datos.

## Alcance

- Incluye:
  - el formato y el cifrado (TDD);
  - leer y escribir todas las tablas;
  - exportar y compartir;
  - restaurar con resumen y confirmación;
  - la pantalla «Copia de seguridad» desde Más.
- Excluye: respaldo automático o programado, sincronización y restaurar de forma selectiva.

## Restricciones

- La restauración es atómica (una transacción): si algo falla, los datos actuales quedan intactos.
- Después de restaurar, las pantallas deben mostrar los datos nuevos. Hallazgo del spike: `useLiveQuery` no se refresca tras inserciones masivas en una transacción, así que hay que forzar el refresco.
- La contraseña nunca se guarda ni se registra en logs.

## Configuración

- TDD: on (`src/domain/backup`: formato, validación y cifrado). Runner: `npm test`.
- Commits locales por tarea. Integración: `merge --no-ff` (0008).
- Pronóstico: unas 600 líneas de autoría (> 400: se integra igual, como un solo merge local).
- Build: sí (3 módulos nativos).

## Tareas

- [x] **T1**: dependencias + build de desarrollo en EAS (en paralelo al código).
  - Evidencia: `expo install` de expo-file-system, expo-sharing, expo-document-picker y @noble/ciphers + @noble/hashes; doctor 20/20; build `ea9b4f79-98e0-436c-8ca8-812ac5d2cb26` lanzada.
- [x] **T2**: dominio con TDD: armar y validar el respaldo (versión, checksum) y cifrar o descifrar (AES-GCM + PBKDF2). Una contraseña incorrecta o un archivo alterado deben fallar.
  - Risk: alto (integridad de los datos del usuario) → commit propio.
  - Evidencia (2026-12-20):
    - **RED** con «Cannot find module '../backup'» (6 pruebas). Luego hubo que agregar `@noble/.*` a `transformIgnorePatterns` de Jest, porque es ESM.
    - **GREEN**: 37/37. Cubren ida y vuelta, contraseña incorrecta (`wrong-password`), archivo alterado (se cambia el último byte del cifrado → `BackupError`), archivo ajeno o que no es JSON (`not-a-backup`) y contraseña corta (`weak-password`, mínimo 8).
    - El azar se inyecta; en las pruebas se usa `randomBytes` de noble.
    - typecheck y lint pasan.
- [x] **T3**: datos: leer todas las tablas y reemplazarlas en una transacción, con refresco forzado de las pantallas.
  - Risk: alto (reemplaza todos los datos) → commit propio.
  - Evidencia (2026-12-20):
    - `exportTables` lee las 4 tablas completas, incluidos los borrados lógicos.
    - `replaceAllData` corre en `withTransactionSync`: borra primero lo que referencia a otras tablas, inserta en lotes de 300 respetando las FK y al final hace `onReplaced`.
    - `Migrated` vuelve a montar `LiveStore` (con `key={generation}`) para que las pantallas lean lo restaurado. Así queda resuelto el hallazgo de `useLiveQuery` y las transacciones del spike.
    - Commit `82ae393`.
- [x] **T4**: pantalla «Copia de seguridad» (exportar y restaurar) + entrada en Más.
  - Evidencia (2026-12-20):
    - `src/features/backup/BackupScreen.tsx` en la ruta `/respaldo`.
    - **Crear copia**: contraseña (mínimo 8) y repetirla, con avisos en vivo → cifrar con «Cifrando…» y un indicador → `File` en caché → `Sharing.shareAsync`.
    - **Restaurar**: elegir el archivo (DocumentPicker) → contraseña → «Abrir copia» → resumen (fecha y conteos) → `ConfirmSheet` destructivo → `replaceAllData`. Los errores salen con su mensaje (contraseña incorrecta, no es una copia, dañado).
    - En Más, «Copia de seguridad» pasa de «próximamente» a una fila tocable.
    - typecheck y `eslint --no-cache --max-warnings 0` pasan.
- [x] **T5**: verificar en el A56: exportar, guardar en Drive, cambiar datos, restaurar y ver los datos originales; probar una contraseña incorrecta.
  - Evidencia (2026-12-20):
    - Build `ea9b4f79` instalada; la app abre sin errores nuevos en Metro y la pantalla «Copia de seguridad» se muestra (captura).
    - El **usuario probó** en el A56 crear la copia, guardarla, restaurarla y la contraseña incorrecta, con la versión SQLCipher: «sí funciona bien».
    - El primer intento, con @noble, se quedó cifrando; ver el Log.

## Progreso

- 2026-12-20: se crean el documento y la rama.

## Siguiente paso

Feature cerrada; se integra en develop y se sube. Siguiente en la hoja de ruta: editar categorías.

## Log

- 2026-12-20, T5: **en el A56, el cifrado con @noble quedó «Cifrando…» demasiado tiempo** (PBKDF2 con 200 000 iteraciones en JS sobre Hermes, en modo desarrollo). Corrección: el respaldo pasa a **SQLCipher nativo**, sin build nueva (SQLCipher ya está en la build):
  - `src/db/backup.ts`: `ATTACH … KEY`, `sqlcipher_export` y la tabla `less_backup_meta`; para restaurar, adjuntar → validar → transacción con las columnas comunes.
  - `src/domain/backup.ts` queda con reglas puras y sus pruebas (RED «is not a function» → GREEN, 38/38): literal SQL, contraseña mínima, metadatos y columnas comunes.
  - Se quitaron @noble y su patrón de Jest, y `exportTables`/`replaceAllData` (reemplazados por `exportBackup`/`readBackup`/`restoreBackup`).
  - La pantalla muestra cuántos segundos tardó.
  - Decisión 0017 revisada.

- 2026-12-20: el usuario: «ok sigamos». La copia de seguridad era el siguiente paso propuesto → [[0017 Formato de la copia de seguridad]].
