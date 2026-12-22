---
tipo: decision
estado: aceptada (ubicación y tipo de mes, provisionales)
fecha: 2026-12-20
---

# 0010 — Navegar movimientos por mes

## Contexto

El autor quería ver movimientos de otras fechas sin depender solo del scroll. Las opciones están en [[Navegar movimientos por fecha]].

## Opciones consideradas

- Tocar la fecha larga del encabezado.
- Una fila tipo «brújula» que se desliza hasta la fecha.
- El mes abreviado y el año («dic 2026») con un desplegable. ← elegida por el autor

## Decisión

- En el Inicio, el encabezado muestra **«dic 2026 ▾»** en el lugar de la fecha larga. Al tocarlo se abre una **hoja inferior** con los 12 meses en cuadrícula, flechas para cambiar de año, un punto en los meses con movimientos y los meses futuros desactivados.
- Al cambiar de mes cambian los **ingresos y gastos** («de noviembre») y la **lista de movimientos** del mes. El **saldo total** no cambia.
- Si se ve otro mes, aparece **«Volver a hoy»**. Al registrar un movimiento, el Inicio vuelve al mes actual.

**Provisional (propuesta de Claude, el autor no la ha confirmado):** el selector va en el Inicio y el mes es el del **calendario** (del 1 al último día), no de quincena a quincena.

## Consecuencias

- Pendiente: el gesto de deslizar la lista a izquierda o derecha para cambiar de mes; decidir si el selector también va en Movimientos.
- Implementación: `odd/tasks/design-system-inicio.md`.
