---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0018 — Bloqueo de la app

## Contexto

LESS guarda finanzas personales. La base ya está cifrada ([[0007 Stack tecnológico]]), pero cualquiera con el teléfono desbloqueado podría abrir la app. Budge tenía bloqueo con huella ([[App de referencia - Budge]]).

## Decisión

- **Bloqueo opcional**, que se activa en Más → Bloqueo. Para activarlo hay que autenticarse una vez (así se confirma que funciona en el teléfono).
- Usa la **huella o el rostro** del teléfono, y si fallan, el PIN o patrón del teléfono (`expo-local-authentication`). LESS no guarda ninguna clave propia.
- Se pide **al abrir la app** y **al volver a ella tras 30 segundos o más en segundo plano**. Los cambios rápidos de app (copiar un número, mirar el banco) no la bloquean.
- Mientras está bloqueada, la pantalla muestra solo el logo y el botón «Desbloquear»: no se ven montos.
- Si el teléfono no tiene huella, rostro ni PIN configurado, no se puede activar y se explica por qué.

## Consecuencias

- Requiere una build nueva.
- La preferencia vive en MMKV (no es un dato financiero).
