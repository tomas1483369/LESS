---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0013 — Categorías y cuentas iniciales

## Contexto

El modelo de datos reemplaza los datos de ejemplo del diseño ([[Traspaso diseño a datos]]). El autor definió las categorías y las cuentas con las que arranca LESS.

## Decisión

**Movimiento:** se identifica con **nombre** (qué fue exactamente) y **nota** (opcional). No hay un campo «descripción».

**Categorías de ingreso (6):** Salario · Inversión · Recompensas · Regalos · Negocio · Otro.

**Categorías de gasto (16):** Supermercado · Ropa · Casa · Entretenimiento · Transporte · Regalos · Viaje · Educación · Comida · Trabajo · Electrónica · Deporte · Restaurante · Salud · Comunicaciones · Otro.

- «Regalos» y «Otro» existen en los dos tipos: son categorías distintas, porque una categoría pertenece a un solo tipo.
- Cada categoría trae un ícono y un color por defecto (los tonos de [[0009 Dirección visual Billete colombiano]]), que después se podrán cambiar.
- **Favoritas del «+»:** Comida, Transporte y Supermercado ([[0011 Flujo de registro con categorías primero]]).

**Cuentas iniciales:** Nequi (billetera digital), Bancolombia (cuenta de ahorros) y Efectivo, con **saldo inicial $0**. El saldo real se ajusta después con un movimiento o con la pantalla de editar cuenta (pendiente).

## Consecuencias

- Se crean una sola vez, la primera vez que se abre la app con la base nueva.
- Se reemplazan las categorías de ejemplo del diseño (Mercado → Supermercado; Hogar → Casa; Ocio → Entretenimiento; Servicios → Comunicaciones u Otro).
