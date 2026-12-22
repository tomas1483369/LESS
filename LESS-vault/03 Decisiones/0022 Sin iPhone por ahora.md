---
tipo: decision
estado: aceptada
fecha: 2026-12-21
---

# 0022 — Sin iPhone por ahora

## Contexto

El plan incluía LESS en iPhone para la familia ([[0007 Stack tecnológico]]). Instalar una app propia en un iPhone (aunque sea solo para la familia) exige la cuenta de desarrollador de Apple, que cuesta 99 USD al año. El autor no lo sabía y decidió no pagarla por ahora (2026-12-21).

## Decisión

- LESS sigue siendo **solo Android** mientras tanto (Galaxy A56).
- El código se mantiene compatible con iOS (Expo, sin APIs solo de Android), para poder compilarlo si más adelante se compra la cuenta.
- No se compilan ni se prueban builds de iOS.

## Consecuencias

- La familia con iPhone no puede usar LESS por ahora.
- Si se retoma: cuenta Apple Developer, `eas build --platform ios` con el perfil `preview` y distribución interna (dispositivos registrados).
