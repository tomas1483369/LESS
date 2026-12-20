---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0011 — Flujo de registro con categorías primero

## Contexto

Al autor no le gustó el registro con teclado propio y fichas de cuenta y categoría, ni las tres propuestas de Impeccable (Tiquete, Paso a paso, Ficha con filas). Mostró cuatro capturas de Budge (`00 Inbox/App de referencia - Budge.md`) como referencia. Al pagar en la calle, lo primero que elige es la **categoría**.

## Decisión

Se toman de Budge tres ideas, con el estilo de LESS ([[0009 Dirección visual Billete colombiano]]):

1. **Atajos de categorías favoritas en el «+»**: Gasto, Ingreso y las favoritas (por ahora Comida, Transporte y Mercado). Una favorita abre el formulario con esa categoría.
2. **Gasto o Ingreso abren una lista de categorías** en una hoja inferior, con las más usadas del mes primero. Cada categoría tiene un **color por defecto** (tonos suaves, distintos de las tintas sólidas de las cuentas).
3. **Formulario en este orden:** categoría · valor + COP + **Pagado/Recibido** · Hoy/Ayer y hora (automáticas) · **Nombre** (qué fue exactamente) · cuenta · «Más» con la **Nota**.
4. **Pagado en cada movimiento:** marca de pagado o etiqueta «Pendiente» en la lista. Un movimiento pendiente no mueve el saldo ni los totales del mes.

Las cuentas y las categorías se eligen en hojas con filas grandes, no con fichas.

## Consecuencias

- Para el modelo de datos (otra sesión): cada movimiento necesita `name`, `note`, `is_paid` y la hora; cada categoría, un color por defecto; y hay categorías favoritas.
- Pendiente: editar las favoritas desde el «+», elegir otra fecha que no sea hoy o ayer (requiere un selector de fecha nativo) y repetir/recordar.
