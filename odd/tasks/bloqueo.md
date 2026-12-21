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

- [x] **T1**: dependencia + plugin + build de desarrollo en EAS.
  - Evidencia: `expo-local-authentication` ~58.0.3, plugin con `faceIDPermission`, doctor 20/20, build `ba10bbf1-395b-4dc9-8795-2195f341d2ee`.
- [x] **T2**: dominio con TDD: `shouldLock` (activado o no; al abrir; vuelta del segundo plano ≥ 30 s).
  - Evidencia: **RED** con «Cannot find module '../lock'» (5 pruebas) → **GREEN** con Jest 49/49. Commit `88fdf98`. Sin un tiempo conocido al volver, bloquea.
- [x] **T3**: preferencia + `LockGate` (pantalla de bloqueo) + interruptor en Más.
  - Evidencia (2026-12-20):
    - `useAppLock` (MMKV `prefs.appLock`).
    - `LockGate` envuelve la app y tapa todo con el logo, el título y «Desbloquear». Pide la huella al aparecer, e ignora los cambios de AppState mientras el diálogo o el PIN están abiertos, para que no se vuelva a bloquear en bucle.
    - En Más: interruptor «Bloqueo con huella»; activarlo o desactivarlo pide autenticación. Si el teléfono no tiene huella ni PIN, lo explica.
    - La sección «próximamente» de Más ahora lista lo que viene después del 1 de enero (analítica, presupuestos, metas y Pausa).
    - typecheck, lint, Jest 49/49 y doctor pasan.
- [x] **T4**: verificar en el A56: activar, cerrar y abrir, salir 10 s (no bloquea), salir 40 s (bloquea), y fallback al PIN.
  - Evidencia (2026-12-20): build `ba10bbf1` instalada (`adb install -r`: Success); la app abre sin errores en Metro. El **usuario probó** el bloqueo en su A56: «sí funciona el bloqueo».

## Progreso

- 2026-12-20: se crean el documento y la rama.

## Siguiente paso

Feature cerrada; se integra con el ajuste de tarjetas de la otra sesión y se sube. Siguiente: la revisión general.

## Log

- 2026-12-20: punto 3 de la hoja de ruta → [[0018 Bloqueo de la app]].
