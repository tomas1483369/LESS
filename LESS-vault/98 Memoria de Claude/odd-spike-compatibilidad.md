---
name: odd-spike-compatibilidad
description: "Feature ODD spike-compatibilidad de LESS, cerrada e integrada el 2026-12-20; pendientes"
metadata:
  node_type: memory
  type: project
  originSessionId: 87416d3b-08b0-4ce9-b006-932f602a46ff
  modified: 2026-12-20T17:22:07.005Z
---

Feature ODD **spike-compatibilidad**: CERRADA e integrada en develop (merge d0fd883) el 2026-12-20.
Documento: `odd/tasks/spike-compatibilidad.md`. Resultados en la decisión 0007 del vault.

Pendientes que deja:
- `useLiveQuery` no se refresca tras inserciones masivas en transacción (resolverlo en la feature de movimientos).
- El A56 tiene un less.db con la tabla de prueba: correr `adb shell pm clear com.tmontoya.less` antes de la primera migración real.

Lo que siguió: design system (otra sesión) y la feature [[odd-modelo-datos]].
Relacionado: [[odd-skill-local]], [[obsidian-segundo-cerebro]].
