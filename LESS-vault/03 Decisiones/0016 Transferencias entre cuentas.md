---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0016 — Transferencias entre cuentas

## Contexto

Pasar plata entre cuentas propias (Bancolombia → Nequi, sacar efectivo) no es ni gasto ni ingreso. Si se registra como un gasto y un ingreso, los totales del mes quedan inflados.

## Opciones consideradas

- Un movimiento de tipo `transfer` en la tabla `movements`: obliga a revisar cada lugar que hoy suma «si no es ingreso, es gasto», y la categoría (obligatoria) no aplica.
- **Una tabla propia `transfers`** (cuenta de origen, cuenta de destino, monto, fecha, hora, nota). ← elegida

## Decisión

- Una transferencia **resta de la cuenta de origen y suma a la de destino**. **No cuenta** en los ingresos ni en los gastos del mes.
- Siempre está hecha (no hay transferencias pendientes) y no tiene categoría. El origen y el destino deben ser distintos y el monto mayor que cero.
- Aparece en las listas de movimientos como «Origen → Destino», sin signo. Se puede editar y eliminar (borrado lógico), igual que los movimientos.
- Se registra desde el «+» (Transferencia).

## Consecuencias

- Los saldos por cuenta suman las transferencias; el saldo total no cambia con ellas.
- Un costo de la transferencia (comisión, 4×1000) se registra aparte, como un gasto.
