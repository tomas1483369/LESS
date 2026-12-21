---
tipo: decision
estado: aceptada
fecha: 2026-12-21
---

# 0020 — Actualizaciones a mano (EAS Update)

## Contexto

Cuando el autor use la versión independiente (sin PC), las correcciones tienen que poder llegarle sin reinstalar. EAS Update lo permite, pero por defecto la app consulta a Expo en **cada arranque**, y LESS prioriza la privacidad ([[0006 Datos locales primero]]).

## Decisión

- `expo-updates` con **`checkAutomatically: NEVER`**: LESS **nunca se conecta sola**. En Más → Actualizaciones, «Buscar» comprueba, descarga y reinicia.
- **`runtimeVersion: { policy: "fingerprint" }`**: una actualización solo se aplica a una build con el mismo código nativo; si el nativo cambia, hace falta una build nueva.
- Canales por perfil de build: `preview` y `production`.
- Publicar una actualización: `pnpm dlx eas-cli update --channel production --message "…" --environment production`.
- Expo solo recibe la consulta de versión; nunca los datos financieros (siguen solo en el teléfono).

## Consecuencias

- Solo funciona en la versión independiente (en la de desarrollo, el código llega de Metro).
- Se prueba cuando se haga la build independiente (punto 5 de [[Hoja de ruta 2027]]).
- Pendiente evaluar la firma de actualizaciones (code signing) si LESS se publica en tiendas.
