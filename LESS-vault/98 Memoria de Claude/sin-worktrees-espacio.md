---
name: sin-worktrees-espacio
description: El usuario no quiere worktrees ni acumular GB de caché o basura; vigilar el espacio en disco
metadata:
  type: feedback
---

No crear git worktrees (cada uno duplicaría node_modules, unos 800 MB) y no dejar acumular caché o basura: APK descargados, capturas, caché de npm y Metro.

**Why:** el usuario lo pidió explícitamente el 2026-12-20: «no quiero comenzar a acumular GB de espacio, caché o basura».
**How to apply:**
- Para trabajar en paralelo, alternar ramas en la misma carpeta o pausar una sesión, nunca usar worktrees.
- Borrar los APK después de instalarlos.
- Limpiar las capturas del scratchpad.
- Antes de limpiar `npm cache` (unos 1,6 GB el 2026-12-20, por los npx), preguntar al usuario.
Relacionado: [[dos-sesiones-diseno-datos]].
