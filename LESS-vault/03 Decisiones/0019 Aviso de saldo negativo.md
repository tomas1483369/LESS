---
tipo: decision
estado: aceptada
fecha: 2026-12-20
---

# 0019 — Aviso de saldo negativo

## Contexto

Probando transferencias, el autor notó que LESS deja sacar plata de una cuenta en negativo (Nequi) sin decir nada, cuando en la vida real esa cuenta no puede quedar en negativo.

## Opciones consideradas

1. **Avisar y dejar seguir.** ← elegida por el autor
2. Bloquear el guardado.
3. No hacer nada.

## Decisión

Si un gasto o una transferencia deja la cuenta en negativo (o más negativa de lo que ya estaba), el formulario muestra en rojo «Nequi quedaría en −$X. Puedes guardarlo igual.» y deja guardar. Así LESS sirve aunque no esté al día con el banco; el saldo se corrige después en la cuenta ([[0014 Editar el saldo como saldo actual]]).

## Consecuencias

- Al editar, el cálculo descuenta lo que el movimiento ya restaba, para no contarlo dos veces (`balanceAfter` en `src/domain/ledger.ts`).
- Lo pendiente no cuenta (no mueve el saldo).
