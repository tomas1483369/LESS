---
name: dos-sesiones-diseno-datos
description: "El usuario reparte LESS en dos sesiones de Claude (2026-12-20) - una diseño/UI, otra modelo de datos"
metadata:
  node_type: memory
  type: project
  originSessionId: eaf54f6b-2c05-4980-bbcb-d60c145e5220
  modified: 2026-12-20T18:11:53.562Z
---

Desde 2026-12-20 el usuario trabaja LESS con dos sesiones de Claude en paralelo: una lleva el **diseño** (src/design, pantallas en src/app, formulario de registro) y la otra el **modelo de datos** (src/db, migraciones, repositorios, reglas en src/domain).

**Why:** el usuario lo pidió así; compartir carpeta y rama causó una recarga con rutas a medias.
**How to apply:** en la sesión de diseño no tocar src/db; recomendar rama/worktree propio para la otra sesión (`feat/modelo-datos`). El punto de unión es `src/features/demo/store.tsx` (tipos Account/Category/Movement, balanceOf), que se reemplaza por repositorios Drizzle. Ver [[odd-design-system-inicio]].
