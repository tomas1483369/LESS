---
tipo: idea
estado: descartada
creado: 2026-12-20
tags: [importar, budge, migración]
---

# Importar historial de Budge

> **Descartada (2026-12-20):** el autor prefiere empezar de cero en LESS y tener una versión sólida para arrancar 2027.

## La idea

Traer a LESS los gastos e ingresos que el autor registró en Budge, para no empezar de cero.

## El problema

Budge no maneja varias cuentas: solo suma ingresos y descuenta gastos de un único total. LESS exige que cada movimiento tenga una cuenta.

## Cómo podría funcionar

1. Exportar desde Budge (por confirmar: ¿tiene exportar? Sabemos que **importa** CSV con cabecera `Format version, Period, User ID`; ver [[App de referencia - Budge]]).
2. En LESS: «Importar desde Budge» → elegir el archivo → asignar **todo a una cuenta**:
   - **Opción A (recomendada):** una cuenta nueva «Budge (histórico)», archivable, para que el historial no mueva los saldos de Nequi, Bancolombia y Efectivo.
   - **Opción B:** una cuenta existente elegida por el usuario.
3. **Categorías:** emparejar por nombre con las de LESS; las que no coincidan van a «Otro», o se elige a cuál va cada una en una pantalla de emparejamiento.
4. Vista previa antes de importar (cuántos movimientos, desde qué fecha) y que se pueda deshacer.

## Dudas / riesgos

- Sin un archivo de ejemplo real no se conoce el formato de exportación.
- Duplicados si se importa dos veces (usar fecha + monto + nombre para detectarlos).
- El hallazgo de `useLiveQuery` con inserciones masivas: hay que reutilizar el refresco forzado del respaldo.

## Relacionado

- [[0016 Transferencias entre cuentas]] · [[0017 Formato de la copia de seguridad]] · [[App de referencia - Budge]]
