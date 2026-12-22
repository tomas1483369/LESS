---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0014 — Editar el saldo como saldo actual

## Contexto

Las cuentas arrancan en $0 ([[0013 Categorías y cuentas iniciales]]). Para que LESS muestre los saldos reales, el usuario tiene que poder corregirlos. Internamente, el saldo de una cuenta es `saldo inicial + ingresos pagados − gastos pagados`.

## Opciones consideradas

- Pedir el **saldo inicial**: obliga a calcular cuánto había antes del primer movimiento registrado.
- Pedir el **saldo actual** (lo que dice el banco hoy) y calcular el inicial. ← elegida
- Registrar un movimiento de «ajuste»: ensucia los ingresos y gastos del mes.

## Decisión

En la pantalla de la cuenta se edita el **saldo actual**. LESS guarda `saldo inicial = saldo actual − (ingresos pagados − gastos pagados)`, que puede quedar negativo. Lo pendiente no cuenta.

## Consecuencias

- El ajuste no aparece como ingreso ni como gasto del mes.
- Una cuenta solo se puede archivar si no tiene movimientos (por ahora).
