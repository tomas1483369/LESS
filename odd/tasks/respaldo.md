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

- [ ] **T1**: dependencias + build de desarrollo en EAS (en paralelo al código).
- [ ] **T2**: dominio con TDD: armar y validar el respaldo (versión, checksum) y cifrar o descifrar (AES-GCM + PBKDF2). Una contraseña incorrecta o un archivo alterado deben fallar.
  - Risk: alto (integridad de los datos del usuario) → commit propio.
- [ ] **T3**: datos: leer todas las tablas y reemplazarlas en una transacción, con refresco forzado de las pantallas.
  - Risk: alto (reemplaza todos los datos) → commit propio.
- [ ] **T4**: pantalla «Copia de seguridad» (exportar y restaurar) + entrada en Más.
- [ ] **T5**: verificar en el A56: exportar, guardar en Drive, cambiar datos, restaurar y ver los datos originales; probar una contraseña incorrecta.

## Progreso

- 2026-12-20: se crean el documento y la rama.

## Siguiente paso

T1.

## Log

- 2026-12-20: el usuario: «ok sigamos». La copia de seguridad era el siguiente paso propuesto → [[0017 Formato de la copia de seguridad]].
