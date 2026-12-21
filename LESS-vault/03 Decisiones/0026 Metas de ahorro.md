---
tipo: decision
estado: aceptada
fecha: 2026-12-21
---

# 0026 — Metas de ahorro con aportes a mano

## Contexto

El autor eligió las metas de ahorro como siguiente función ([[Metas de ahorro]]) y prefirió llevarlas con aportes a mano (2026-12-21).

## Decisión

- Cada meta tiene nombre, ícono y color (los mismos de las categorías), un **monto objetivo** y una **fecha límite opcional**.
- Lo ahorrado se lleva con **aportes a mano** («Agregar $200.000») y **retiros**; es solo seguimiento: **no mueve los saldos** de las cuentas ni cuenta como gasto o ingreso.
- LESS muestra cuánto llevas, cuánto falta y, si hay fecha, cuánto apartar por mes para llegar a tiempo.
- Al llegar al objetivo la meta se marca como cumplida (se puede seguir aportando o archivarla).
- Tablas `goals` y `goal_contributions` en la base cifrada (montos en unidad mínima ISO 4217); entran en la copia de seguridad.

## Consecuencias

- Migración nueva (solo crea tablas).
- Entrada en Más → «Metas de ahorro» (sale de la lista de «próximamente»).
