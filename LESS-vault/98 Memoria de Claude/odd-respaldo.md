---
name: odd-respaldo
description: Feature ODD respaldo de LESS (2026-12-20), rama feat/respaldo; copia cifrada exportar/restaurar
metadata:
  type: project
---

Feature **respaldo**: cerrada e integrada en develop y subida el 2026-12-20 (revisada a SQLCipher nativo, sin @noble). Documento: `odd/tasks/respaldo.md`. Decisión 0017: AES-256-GCM + PBKDF2-SHA256 (200 000 iteraciones), con @noble y archivo `.less`.
Estado: T1 a T4 hechas (commit 6532fe0). Requiere la build de desarrollo `ea9b4f79` (expo-file-system, sharing, document-picker). T5 confirmada por el usuario.
Antes del merge: el de develop trae `feat/dialogo-confirmacion` ya integrado (2bb3450).
Relacionado: [[odd-transferencias]].
