---
tipo: decision
estado: aceptada (la nube sigue abierta)
fecha: 2026-12-19
---

# 0006 — Datos locales primero

## Contexto

Al inicio la app la usará solo el autor. No hace falta tener cuentas de usuario ni un servidor.

## Decisión

Los datos se guardan **en el teléfono**, en una base de datos local.

## Plan para no perder datos (aprobado el 2026-12-19)

1. **Desde el día 1, diseñar para sincronizar más adelante:** cada registro tiene un ID único (UUID), fecha de creación y de actualización, y se borra con una marca (borrado lógico). No cuesta casi nada y deja abierta la puerta a la nube sin migraciones difíciles.
2. **Copia de seguridad:** exportar e importar un archivo cifrado (JSON) que se guarda en el Google Drive o iCloud del usuario. Protege contra perder o cambiar el teléfono, sin servidor ni costos.
3. **Más adelante, sincronización real:** preferencia por **Supabase**, con Firebase como alternativa (comparación en [[Stack]]). Solo cuando haya más de un dispositivo o más usuarios.

## Consecuencias

- La versión 1 no necesita inicio de sesión ni conexión a internet.
- Si se pierde el teléfono sin copia de seguridad, se pierden los datos. Por eso conviene el punto 2.
