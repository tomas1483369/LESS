---
name: estado-pnpm-revision
description: LESS pasó a pnpm y cerró la revisión general; integrado en develop 230c0a7 el 2026-12-20
metadata:
  type: project
---

2026-12-20: integrados en develop y subidos (230c0a7):
- **pnpm 12**, enlazado aislado: `allowBuilds` (esbuild y @parcel/watcher en false), `minimumReleaseAge: 4320` y `trustPolicy: no-downgrade`. La build en EAS con pnpm funciona (`4f133d78`). Los comandos están en CLAUDE.md. Se vació la caché de npm (1,6 GB) con permiso.
- **Revisión general**: 7 hallazgos del revisor corregidos, más el aviso de saldo negativo (decisión 0019). Documento: `odd/tasks/revision-general.md`.
- Metro corre con `pnpm exec expo start --dev-client --localhost`.
Siguiente en la hoja de ruta: 5) la versión independiente y 6) el arranque limpio el 1 de enero.
Relacionado: [[meta-2027]], [[sin-worktrees-espacio]].
