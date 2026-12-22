---
name: odd-arte-tarjetas
description: "Feature ODD de diseños de tarjeta de cuenta (2026-12-20), rama feat/arte-tarjetas; estado y pendientes"
metadata:
  node_type: memory
  type: project
  originSessionId: eaf54f6b-2c05-4980-bbcb-d60c145e5220
  modified: 2026-12-20T22:23:34.648Z
---

Documento: `odd/tasks/arte-tarjetas.md`. **Cerrada e integrada en develop el 2026-12-20** (merge a893625, local, sin push).
20 diseños SVG (decisión 0015) en `src/design/cardArtSvg.ts` + `cardArt.tsx` (`cardArtFamilies`, `defaultArtFor` por nombre). Build con react-native-svg instalada en el A56.
Versiones de franja hechas y verificadas en el A56: `src/design/cardArtStrip.ts`, integradas en develop el 2026-12-20 (merge 79acd17, local, sin push). En datos: campo de diseño + selector.

2026-12-20: Davivienda (rojo) y Efectivo (verde) rehechos en versión minimalista; Nequi, Bancolombia y Nu sin cambios. Integrado en develop (66334c5, local, sin push). Claves retiradas vuelven al diseño del banco por nombre.

**Why:** retomar la feature tras pérdida de contexto.
**How to apply:** leer el documento de feature; no tocar src/db ni src/features/data ([[dos-sesiones-diseno-datos]]).
