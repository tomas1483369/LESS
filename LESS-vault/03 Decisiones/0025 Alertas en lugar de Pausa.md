---
tipo: decision
estado: aceptada
fecha: 2026-12-21
---

# 0025 — Alertas de gasto en lugar de «Pausa»

## Contexto

«Pausa» estaba en la lista de funciones para después de la versión 1 ([[0005 Alcance de la versión 1]]), pero sin una definición clara. Al retomarla, el autor prefirió algo más útil: que LESS avise cuando se está gastando mucho (2026-12-21). También descartó los movimientos recurrentes («no me suena»).

## Decisión

- Se reemplaza «Pausa» por **alertas de gasto**: avisos cuando el gasto va más rápido de lo normal o se acerca o pasa un presupuesto ([[0023 Presupuestos]]).
- Las notificaciones serán **locales** (las programa el propio teléfono); LESS no envía datos a ningún servidor ([[0006 Datos locales primero]]).
- Se descartan los movimientos recurrentes por ahora.

## Consecuencias

- Requiere `expo-notifications` (módulo nativo): hará falta una compilación nueva de LESS y LESS Dev; conviene hacerla junto con el nuevo ícono.
- Por definir: qué cuenta como «gastar mucho», cuándo y cada cuánto avisar, y cómo apagarlas.
