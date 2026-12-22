---
name: metro-migraciones-sql
description: Tras crear o editar una migración .sql (drizzle-kit --custom), reiniciar Metro con --clear antes de abrir LESS Dev
metadata:
  type: feedback
---

Después de `drizzle-kit generate --custom` y reemplazar el contenido del .sql, Metro (en Windows) puede no notar el cambio y servir la versión de plantilla (solo el comentario «Custom SQL migration file…»). LESS Dev falla al arrancar con «No se pudo abrir tus datos / Failed to run the query '-- Custom SQL migration file…'» (pasó el 2026-12-21 con la 0005).

**Why:** el bundle de desarrollo incrusta el .sql y la caché/observador de Metro no detecta el reemplazo; el usuario vio la pantalla de error.
**How to apply:** tras escribir una migración, detener Metro y arrancarlo con `--clear` antes de recargar LESS Dev. `eas update` arma el bundle desde cero, así que la app real no se ve afectada, pero verificar siempre primero en LESS Dev ([[proximo-paso]]).
