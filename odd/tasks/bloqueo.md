# bloqueo

> Documento de feature ODD. Única autoridad de este trabajo. Memoria: `odd-bloqueo`.
> Rama: `feat/bloqueo` (sale de `develop` en `0826ee8`). Vault: [[0018 Bloqueo de la app]], [[Hoja de ruta 2027]] (punto 3).

## Objetivo

Que LESS pida la huella, el rostro o el PIN del teléfono al abrirse y al volver después de un rato, si el usuario lo activa.

## Alcance

- Incluye: la regla de «cuándo volver a bloquear» (TDD), la preferencia en MMKV, la pantalla de bloqueo que tapa la app, y activar o desactivar desde Más (con autenticación).
- Excluye: un PIN propio de LESS, ocultar la vista previa en el selector de apps (FLAG_SECURE) y bloquear por inactividad dentro de la app.

## Configuración

- TDD: on (`src/domain/lock.ts`). Runner: `npm test`. Commits por tarea. Integración: `merge --no-ff`.
- Build: sí (expo-local-authentication). Pronóstico: unas 250 líneas.

## Tareas

- [ ] **T1**: dependencia + plugin + build de desarrollo en EAS.
- [ ] **T2**: dominio con TDD: `shouldLock` (activado o no; al abrir; vuelta del segundo plano ≥ 30 s).
- [ ] **T3**: preferencia + `LockGate` (pantalla de bloqueo) + interruptor en Más.
- [ ] **T4**: verificar en el A56: activar, cerrar y abrir, salir 10 s (no bloquea), salir 40 s (bloquea), y fallback al PIN.

## Progreso

- 2026-12-20: se crean el documento y la rama.

## Siguiente paso

T1.

## Log

- 2026-12-20: punto 3 de la hoja de ruta → [[0018 Bloqueo de la app]].
